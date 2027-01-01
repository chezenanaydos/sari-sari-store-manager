/* ==========================================================================
   Sarimi - public pages
   Theme toggle, signed-in header state, and the sign-up/login forms.
   ========================================================================== */

(() => {
    'use strict';

    const root = document.documentElement;
    const THEME_KEY = 'zen-store-theme';
    const APP_HOME = '/index.html#/home';
    const page = document.body.dataset.page || '';
    const themeButtons = document.querySelectorAll('[data-theme-toggle]');

    // Old bookmarks like /#/pos pointed at the app when it lived at the root.
    // Hand those hash routes over to the app now that / is the landing page.
    if (page === 'landing') {
        const forwardLegacyAppRoute = () => {
            if (/^#\/[a-z]/i.test(window.location.hash)) {
                window.location.replace('/index.html' + window.location.hash);
            }
        };
        forwardLegacyAppRoute();
        window.addEventListener('hashchange', forwardLegacyAppRoute);
    }

    function applyTheme(theme) {
        if (theme === 'light') root.dataset.theme = 'light';
        else delete root.dataset.theme;

        const isLight = theme === 'light';
        const label = isLight ? 'Switch to dark mode' : 'Switch to light mode';

        themeButtons.forEach((button) => {
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
        });
    }

    function savedTheme() {
        try {
            return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
        } catch {
            return root.dataset.theme === 'light' ? 'light' : 'dark';
        }
    }

    function toggleTheme() {
        const next = (root.dataset.theme === 'light') ? 'dark' : 'light';
        try {
            window.localStorage.setItem(THEME_KEY, next);
        } catch {
            /* The page can still switch for this visit. */
        }
        applyTheme(next);
    }

    themeButtons.forEach((button) => {
        button.addEventListener('click', toggleTheme);
    });
    applyTheme(savedTheme());

    window.addEventListener('storage', (event) => {
        if (event.key === THEME_KEY) applyTheme(savedTheme());
    });

    // Password show/hide buttons.
    document.querySelectorAll('[data-toggle-password]').forEach((button) => {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;

        button.addEventListener('click', () => {
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            button.textContent = show ? 'Hide' : 'Show';
            button.setAttribute('aria-pressed', String(show));
            button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
            input.focus({ preventScroll: true });
        });
    });

    function showMessage(element, text, tone = 'error') {
        if (!element) return;
        element.textContent = text || '';
        element.dataset.tone = tone;
        element.hidden = !text;
    }

    function setBusy(button, busy, busyLabel) {
        if (!button) return;
        if (!button.dataset.label) button.dataset.label = button.textContent;
        button.disabled = busy;
        button.textContent = busy ? busyLabel : button.dataset.label;
    }

    async function readResponse(response) {
        try {
            return await response.json();
        } catch {
            return {};
        }
    }

    function friendlyError(error, fallback) {
        if (error && error.name === 'TypeError') {
            return 'Could not reach the server. Check your connection and try again.';
        }
        return (error && error.message) || fallback;
    }

    // Sign up.
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        const message = document.getElementById('signup-message');
        const submitButton = signupForm.querySelector('[type="submit"]');

        signupForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            showMessage(message, '');

            const data = Object.fromEntries(new FormData(signupForm).entries());
            const fullName = String(data.fullName || '').trim();
            const username = String(data.username || '').trim();
            const email = String(data.email || '').trim();
            const password = String(data.password || '');
            const confirmPassword = String(data.confirmPassword || '');

            if (password.length < 8) {
                showMessage(message, 'Use at least 8 characters for your password.');
                document.getElementById('signup-password')?.focus();
                return;
            }

            if (password !== confirmPassword) {
                showMessage(message, 'Those passwords do not match. Try again.');
                document.getElementById('signup-confirm-password')?.focus();
                return;
            }

            setBusy(submitButton, true, 'Creating account...');

            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({ fullName, username, email, password })
                });
                const body = await readResponse(response);

                if (!response.ok) {
                    throw new Error(body.error || 'Could not create your account. Please try again.');
                }

                showMessage(message, 'Account created. Opening Sarimi...', 'success');
                submitButton.textContent = 'Opening your store...';
                window.location.assign(APP_HOME);
            } catch (error) {
                showMessage(message, friendlyError(error, 'Could not create your account. Please try again.'));
                setBusy(submitButton, false);
            }
        });
    }

    // Log in.
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const message = document.getElementById('login-message');
        const submitButton = loginForm.querySelector('[type="submit"]');

        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            showMessage(message, '');

            const data = Object.fromEntries(new FormData(loginForm).entries());
            const login = String(data.login || '').trim();
            const password = String(data.password || '');

            if (!login || !password) {
                showMessage(message, 'Enter your username or email and password.');
                return;
            }

            setBusy(submitButton, true, 'Signing in...');

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({ login, password })
                });
                const body = await readResponse(response);

                if (!response.ok) {
                    throw new Error(body.error || 'Could not sign in. Please try again.');
                }

                showMessage(message, 'Signed in. Opening Sarimi...', 'success');
                submitButton.textContent = 'Opening your store...';
                window.location.assign(APP_HOME);
            } catch (error) {
                showMessage(message, friendlyError(error, 'Could not sign in. Please try again.'));
                setBusy(submitButton, false);
            }
        });
    }

    // Google, Microsoft, and GitHub buttons. Only the ones set up on the server show.
    const SOCIAL_MESSAGES = {
        cancelled: 'Sign-in was cancelled. You can try again anytime.',
        expired: 'That sign-in took too long or was interrupted. Please try again.',
        exists: 'An account already uses that email. Log in with your password, or the sign-in you used before, then connect this one from the Account page.',
        unavailable: 'That sign-in option is not available right now.',
        failed: 'Could not sign in with that account. Please try again.'
    };

    async function loadSocialLogin() {
        const box = document.getElementById('social-login');
        if (!box) return;

        const params = new URLSearchParams(window.location.search);
        if (params.has('social')) {
            const text = SOCIAL_MESSAGES[params.get('social')] || SOCIAL_MESSAGES.failed;
            showMessage(document.getElementById('login-message'), text);
            window.history.replaceState(null, '', window.location.pathname);
        }

        try {
            const response = await fetch('/api/auth/social', { credentials: 'same-origin' });
            if (!response.ok) return;
            const { available } = await response.json();
            box.querySelectorAll('[data-provider]').forEach((link) => {
                link.hidden = !available.includes(link.dataset.provider);
            });
            box.hidden = !available.length;
        } catch {
            /* Username and password still work without these buttons. */
        }
    }

    loadSocialLogin();

    // Signed-in state: tweak the landing header and send signed-in visitors to the app.
    async function checkSession() {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) return;

            const data = await response.json();
            if (!data.user) return;

            if (page === 'landing') {
                document.querySelectorAll('[data-auth="signed-out"]').forEach((element) => {
                    element.hidden = true;
                });
                document.querySelectorAll('[data-auth="signed-in"]').forEach((element) => {
                    element.hidden = false;
                });
            } else if (page === 'login' || page === 'signup') {
                window.location.replace(APP_HOME);
            }
        } catch {
            /* Staying on the page is safe when the session check fails. */
        }
    }

    checkSession();
})();
