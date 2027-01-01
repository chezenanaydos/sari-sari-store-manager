// Sign in, sign up, and connect with Google, Microsoft, or GitHub (OAuth 2.0 code flow + PKCE).
// A provider turns on only when both its CLIENT_ID and CLIENT_SECRET are set in .env.
const crypto = require('crypto');

const STATE_COOKIE = 'sarimi_oauth';
const STATE_MINUTES = 10;

const PROVIDERS = {
    google: {
        id: process.env.GOOGLE_CLIENT_ID,
        secret: process.env.GOOGLE_CLIENT_SECRET,
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        scope: 'openid email profile',
        extra: { prompt: 'select_account' },
        async profile(token) {
            const data = await getJson('https://openidconnect.googleapis.com/v1/userinfo', token);
            return { id: data.sub, name: data.name, email: data.email_verified === true ? data.email : '' };
        }
    },
    microsoft: {
        id: process.env.MICROSOFT_CLIENT_ID,
        secret: process.env.MICROSOFT_CLIENT_SECRET,
        authorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
        tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        scope: 'openid email profile',
        extra: { prompt: 'select_account' },
        async profile(token) {
            const data = await getJson('https://graph.microsoft.com/oidc/userinfo', token);
            return { id: data.sub, name: data.name, email: data.email };
        }
    },
    github: {
        id: process.env.GITHUB_CLIENT_ID,
        secret: process.env.GITHUB_CLIENT_SECRET,
        authorizeUrl: 'https://github.com/login/oauth/authorize',
        tokenUrl: 'https://github.com/login/oauth/access_token',
        scope: 'read:user user:email',
        extra: {},
        async profile(token) {
            const data = await getJson('https://api.github.com/user', token);
            const emails = await getJson('https://api.github.com/user/emails', token);
            const primary = Array.isArray(emails) && emails.find((item) => item.primary && item.verified);
            return { id: data.id, name: data.name, email: primary ? primary.email : '', username: data.login };
        }
    }
};

async function getJson(url, token) {
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'User-Agent': 'Sarimi' },
        signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`Profile request failed (${response.status})`);
    return response.json();
}

async function exchangeCode(provider, code, verifier, redirectUri) {
    const response = await fetch(provider.tokenUrl, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: provider.id,
            client_secret: provider.secret,
            code,
            code_verifier: verifier,
            redirect_uri: redirectUri
        }),
        signal: AbortSignal.timeout(10000)
    });
    const data = await response.json().catch(() => ({}));
    // GitHub reports errors with status 200, so check for the token too.
    if (!response.ok || !data.access_token) {
        throw new Error(`Token request failed (${response.status} ${data.error || 'no token'})`);
    }
    return data.access_token;
}

function usernameBase(profile) {
    const source = profile.username || String(profile.email || '').split('@')[0] || profile.name || '';
    const clean = String(source).toLowerCase().replace(/[^a-z0-9_.-]+/g, '').slice(0, 30);
    return clean.length >= 3 ? clean : 'store';
}

module.exports = function addSocialLogin(app, { pool, port, getCookie, createSession, currentUser }) {
    const appUrl = new URL(process.env.APP_URL || `http://localhost:${port}`);
    const available = Object.keys(PROVIDERS).filter((name) => PROVIDERS[name].id && PROVIDERS[name].secret);
    const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';

    // Adds one new table and leaves users and sessions as they are.
    let tableReady = null;
    function ensureTable() {
        if (!tableReady) {
            tableReady = pool.query(
                `CREATE TABLE IF NOT EXISTS social_accounts (
                    provider text NOT NULL,
                    provider_user_id text NOT NULL,
                    user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    created_at timestamptz NOT NULL DEFAULT now(),
                    PRIMARY KEY (provider, provider_user_id),
                    UNIQUE (user_id, provider)
                )`
            ).catch((err) => {
                tableReady = null;
                throw err;
            });
        }
        return tableReady;
    }

    const redirectUri = (name) => new URL(`/api/auth/social/${name}/callback`, appUrl).href;
    const appendStateCookie = (res, value, maxAge) => res.append(
        'Set-Cookie',
        `${STATE_COOKIE}=${value}; HttpOnly; SameSite=Lax; Path=/api/auth/social; Max-Age=${maxAge}${secure}`
    );

    async function findLinkedUser(name, providerUserId) {
        const result = await pool.query(
            'SELECT user_id FROM social_accounts WHERE provider = $1 AND provider_user_id = $2',
            [name, providerUserId]
        );
        return result.rows[0] ? result.rows[0].user_id : null;
    }

    async function createUser(name, profile) {
        const base = usernameBase(profile);
        for (let attempt = 0; attempt < 6; attempt += 1) {
            const username = attempt ? `${base}${crypto.randomInt(1000, 999999)}` : base;
            try {
                // One statement, so a failure never leaves a user without its sign-in.
                // 'social' is not a real hash, so password login can never match it.
                const result = await pool.query(
                    `WITH new_user AS (
                        INSERT INTO users (full_name, username, email, password_hash)
                        VALUES ($1, $2, NULLIF($3, ''), 'social')
                        RETURNING id
                    )
                    INSERT INTO social_accounts (provider, provider_user_id, user_id)
                    SELECT $4, $5, id FROM new_user
                    RETURNING user_id`,
                    [profile.name || null, username, profile.email, name, profile.id]
                );
                return result.rows[0].user_id;
            } catch (err) {
                if (err.code !== '23505') throw err;
                // The same person may have finished signing up in another tab.
                const linked = await findLinkedUser(name, profile.id);
                if (linked) return linked;
                if (err.constraint === 'users_email_key') return null;
            }
        }
        throw new Error('Could not find a free username');
    }

    app.use('/api/auth/social', (req, res, next) => {
        res.setHeader('Cache-Control', 'no-store');
        next();
    });

    app.get('/api/auth/social', async (req, res) => {
        try {
            let connected = [];
            const user = available.length ? await currentUser(req) : null;
            if (user) {
                await ensureTable();
                const result = await pool.query('SELECT provider FROM social_accounts WHERE user_id = $1', [user.id]);
                connected = result.rows.map((row) => row.provider);
            }
            res.json({ available, connected });
        } catch (err) {
            console.error('Social sign-in check failed:', err.message);
            res.status(500).json({ error: 'Could not check connected accounts.' });
        }
    });

    app.get('/api/auth/social/:provider/start', (req, res) => {
        const name = req.params.provider;
        const connect = req.query.connect === '1';
        if (!available.includes(name)) return res.redirect('/login.html?social=unavailable');

        // The return address uses APP_URL, and cookies do not carry over from
        // 127.0.0.1 to localhost, so move to the APP_URL address once before starting.
        if (req.headers.host !== appUrl.host && req.query.moved !== '1') {
            const target = new URL(`/api/auth/social/${name}/start`, appUrl);
            target.searchParams.set('moved', '1');
            if (connect) target.searchParams.set('connect', '1');
            return res.redirect(target.href);
        }

        const provider = PROVIDERS[name];
        const state = crypto.randomBytes(24).toString('hex');
        const verifier = crypto.randomBytes(32).toString('hex');
        appendStateCookie(res, [name, state, verifier, connect ? 'connect' : 'login'].join('.'), STATE_MINUTES * 60);

        const target = new URL(provider.authorizeUrl);
        target.search = new URLSearchParams({
            client_id: provider.id,
            redirect_uri: redirectUri(name),
            response_type: 'code',
            scope: provider.scope,
            state,
            code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
            code_challenge_method: 'S256',
            ...provider.extra
        });
        return res.redirect(target.href);
    });

    app.get('/api/auth/social/:provider/callback', async (req, res) => {
        const name = req.params.provider;
        const [savedName, savedState, verifier, mode] = String(getCookie(req, STATE_COOKIE) || '').split('.');
        const finish = (result) => {
            appendStateCookie(res, '', 0);
            if (mode === 'connect') return res.redirect(`/index.html?social=${result}&provider=${savedName}#/account`);
            return res.redirect(`/login.html?social=${result}`);
        };

        try {
            const validState = available.includes(name) && savedName === name && verifier
                && typeof req.query.state === 'string' && req.query.state === savedState;
            if (!validState) return finish('expired');
            if (req.query.error) return finish(req.query.error === 'access_denied' ? 'cancelled' : 'failed');
            if (typeof req.query.code !== 'string') return finish('failed');

            const provider = PROVIDERS[name];
            const token = await exchangeCode(provider, req.query.code, verifier, redirectUri(name));
            const raw = await provider.profile(token);
            if (!raw.id) throw new Error('The profile has no account ID');
            const profile = {
                id: String(raw.id),
                name: String(raw.name || '').trim().slice(0, 100),
                email: String(raw.email || '').trim().toLowerCase(),
                username: raw.username
            };

            await ensureTable();
            const linkedUserId = await findLinkedUser(name, profile.id);

            if (mode === 'connect') {
                const user = await currentUser(req);
                if (!user) return finish('signin');
                if (linkedUserId) return finish(String(linkedUserId) === String(user.id) ? 'connected' : 'taken');
                try {
                    await pool.query(
                        'INSERT INTO social_accounts (provider, provider_user_id, user_id) VALUES ($1, $2, $3)',
                        [name, profile.id, user.id]
                    );
                } catch (err) {
                    if (err.code === '23505') return finish('taken');
                    throw err;
                }
                return finish('connected');
            }

            // Never join accounts just because the emails match: emails typed at sign-up
            // are not verified, so someone else may have registered that address.
            const userId = linkedUserId || await createUser(name, profile);
            if (!userId) return finish('exists');

            await createSession(userId, res);
            appendStateCookie(res, '', 0);
            return res.redirect('/index.html#/home');
        } catch (err) {
            console.error(`${name} sign-in failed:`, err.message);
            return finish('failed');
        }
    });
};
