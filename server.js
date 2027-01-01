require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const path = require('path');
const { promisify } = require('util');
const { Pool } = require('pg');
const addSocialLogin = require('./social-login');
const addMarketPrices = require('./market-prices');
const app = express();
const scrypt = promisify(crypto.scrypt);
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = path.resolve(__dirname);
const SESSION_SECRET = process.env.SESSION_SECRET;
if (!process.env.DATABASE_URL || !SESSION_SECRET) {
    console.error('Set DATABASE_URL and SESSION_SECRET in .env before starting.');
    process.exit(1);
}
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10
});
pool.on('error', (err) => {
    console.error('PostgreSQL connection error:', err.message);
});
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
const failedLogins = new Map();
const SESSION_DAYS = 30;
const COOKIE_NAME = 'zen_session';
function setSessionCookie(res, token, maxAgeSeconds) {
    const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
    res.setHeader(
        'Set-Cookie',
        `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure}`
    );
}
function clearSessionCookie(res) {
    const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
    res.setHeader(
        'Set-Cookie',
        `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`
    );
}
function getCookie(req, name) {
    const cookieHeader = req.headers.cookie || '';
    for (const part of cookieHeader.split(';')) {
        const separator = part.indexOf('=');
        if (separator < 0) continue;
        if (part.slice(0, separator).trim() === name) {
            return decodeURIComponent(part.slice(separator + 1).trim());
        }
    }
    return null;
}
function hashToken(token) {
    return crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
}
function normalizeLogin(value) {
    return String(value || '').trim().toLowerCase();
}
function safeUser(row) {
    return {
        id: row.id,
        fullName: row.full_name,
        username: row.username,
        email: row.email
    };
}
async function createSession(userId, res) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await pool.query(
        'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
        [userId, tokenHash, expiresAt]
    );
    setSessionCookie(res, token, SESSION_DAYS * 24 * 60 * 60);
}
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ ok: true, database: 'connected' });
    } catch (err) {
        console.error('Database check failed:', err.message);
        res.status(500).json({ ok: false, database: 'disconnected' });
    }
});
app.post('/api/auth/register', async (req, res) => {
    try {
        const fullName = String(req.body.fullName || '').trim();
        const username = normalizeLogin(req.body.username);
        const email = normalizeLogin(req.body.email);
        const password = String(req.body.password || '');
        if (!username || username.length < 3 || username.length > 40) {
            return res.status(400).json({ error: 'Username must be 3 to 40 characters.' });
        }
        if (!/^[a-z0-9_.-]+$/.test(username)) {
            return res.status(400).json({ error: 'Username may use letters, numbers, dot, dash, and underscore.' });
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: 'Enter a valid email address.' });
        }
        if (password.length < 8 || password.length > 200) {
            return res.status(400).json({ error: 'Password must be at least 8 characters.' });
        }
        const salt = crypto.randomBytes(16);
        const derivedKey = await scrypt(password, salt, 64);
        const passwordHash = `scrypt:${salt.toString('hex')}:${derivedKey.toString('hex')}`;
        const result = await pool.query(
            `INSERT INTO users (full_name, username, email, password_hash)
             VALUES ($1, $2, NULLIF($3, ''), $4)
             RETURNING id, full_name, username, email`,
            [fullName || null, username, email, passwordHash]
        );
        await createSession(result.rows[0].id, res);
        return res.status(201).json({ user: safeUser(result.rows[0]) });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'That username or email is already registered.' });
        }
        console.error('Account creation failed:', err.message);
        return res.status(500).json({ error: 'Could not create the account.' });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const login = normalizeLogin(req.body.login || req.body.username || req.body.email);
        const password = String(req.body.password || '');
        if (!login || !password) {
            return res.status(400).json({ error: 'Enter your username or email and password.' });
        }
        const rateKey = login;
        const now = Date.now();
        const attempt = failedLogins.get(rateKey);
        if (attempt && attempt.blockedUntil > now) {
            const minutes = Math.ceil((attempt.blockedUntil - now) / 60000);
            return res.status(429).json({ error: `Too many failed attempts. Try again in about ${minutes} minute(s).` });
        }
        const result = await pool.query(
            `SELECT id, full_name, username, email, password_hash
             FROM users
             WHERE lower(username) = $1 OR lower(coalesce(email, '')) = $1
             LIMIT 1`,
            [login]
        );
        let valid = false;
        const user = result.rows[0];
        if (user) {
            const [scheme, saltHex, keyHex] = String(user.password_hash).split(':');
            if (scheme === 'scrypt' && saltHex && keyHex) {
                const expected = Buffer.from(keyHex, 'hex');
                const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
                valid = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
            }
        }
        if (!user || !valid) {
            const current = failedLogins.get(rateKey) || { count: 0, blockedUntil: 0 };
            current.count += 1;
            if (current.count >= 5) {
                current.count = 0;
                current.blockedUntil = now + 15 * 60 * 1000;
            }
            failedLogins.set(rateKey, current);
            return res.status(401).json({ error: 'Username/email or password is incorrect.' });
        }
        failedLogins.delete(rateKey);
        await createSession(user.id, res);
        return res.json({ user: safeUser(user) });
    } catch (err) {
        console.error('Sign in failed:', err.message);
        return res.status(500).json({ error: 'Could not sign in.' });
    }
});
app.post('/api/auth/logout', async (req, res) => {
    try {
        const token = getCookie(req, COOKIE_NAME);
        if (token) {
            await pool.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
        }
        clearSessionCookie(res);
        res.json({ ok: true });
    } catch (err) {
        console.error('Sign out failed:', err.message);
        res.status(500).json({ error: 'Could not sign out.' });
    }
});
app.get('/api/auth/me', async (req, res) => {
    try {
        const token = getCookie(req, COOKIE_NAME);
        if (!token) return res.json({ user: null });
        const tokenHash = hashToken(token);
        const result = await pool.query(
            `SELECT u.id, u.full_name, u.username, u.email
             FROM sessions s
             JOIN users u ON u.id = s.user_id
             WHERE s.token_hash = $1 AND s.expires_at > now()
             LIMIT 1`,
            [tokenHash]
        );
        if (!result.rows[0]) {
            clearSessionCookie(res);
            return res.json({ user: null });
        }
        res.json({ user: safeUser(result.rows[0]) });
    } catch (err) {
        console.error('Session check failed:', err.message);
        res.status(500).json({ error: 'Could not check sign-in status.' });
    }
});
async function currentUser(req) {
    const token = getCookie(req, COOKIE_NAME);
    if (!token) return null;
    const result = await pool.query(
        'SELECT user_id AS id FROM sessions WHERE token_hash = $1 AND expires_at > now()',
        [hashToken(token)]
    );
    return result.rows[0] || null;
}
addSocialLogin(app, { pool, port: PORT, getCookie, createSession, currentUser });
addMarketPrices(app, { pool, currentUser });
app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return res.status(405).type('text').send('405 Method Not Allowed');
    }
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(
            req.url || '/',
            `http://${req.headers.host || 'localhost'}`
        ).pathname);
    } catch {
        return res.status(400).type('text').send('400 Bad Request');
    }
    const filePath = path.resolve(ROOT_DIR, `.${pathname}`);
    const insideRoot = filePath === ROOT_DIR || filePath.startsWith(ROOT_DIR + path.sep);
    if (!insideRoot) return res.status(403).type('text').send('403 Forbidden');
    const relative = path.relative(ROOT_DIR, filePath);
    if (relative.split(path.sep).some((part) => part.startsWith('.'))) {
        return res.status(404).type('text').send('404 Not Found');
    }
    next();
});
// The landing page is the public front door; the app itself lives at /index.html.
app.get('/', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(path.join(ROOT_DIR, 'landing.html'));
});
app.use(express.static(ROOT_DIR, {
    dotfiles: 'deny',
    index: 'index.html',
    fallthrough: false,
    setHeaders(res) {
        res.setHeader('Cache-Control', 'no-store');
    }
}));
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status === 404 || err.statusCode === 404) {
        return res.status(404).type('text').send('404 Not Found');
    }
    console.error('Request error:', err.message);
    return res.status(500).type('text').send('500 Internal Server Error');
});
const server = app.listen(PORT, HOST, () => {
    console.log('');
    console.log('  Sarimi server is running.');
    console.log(`  Open in browser: http://localhost:${PORT}`);
    console.log('  Press Ctrl+C to stop.');
    console.log('');
});
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already being used by another program.`);
        console.error(`Try a different port: PowerShell -> $env:PORT=3001; node server.js`);
        process.exit(1);
    }
    throw err;
});