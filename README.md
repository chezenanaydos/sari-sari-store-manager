<img src="images/mari-badge.svg" width="96" alt="Mari, the Sarimi mascot">

# Sarimi

A store manager for sari-sari stores: sales, stock, utang, and daily finances in one place.

**Status:** version 0.4, still in development. Not ready for real store records yet.

## Features

- **Overview:** daily totals, charts, best sellers, and low stock alerts
- **POS:** cash, GCash, and utang sales
- **Inventory:** stock levels, Stock in, and Stock out
- **Products:** A to Z catalog where you tick what your store sells (only those show in Inventory and POS), with double-click editing for cost and selling price
- **Groceries:** log what you bought by camera, picture, or typing
- **Finance and History:** sales summaries, past records, and a calculator that recommends selling prices from your monthly expenses
- **AI:** update costs from a typed receipt and compare supermarket prices (saved to your account when signed in; no AI model yet)
- **Accounts:** sign up and log in, or try the app without an account
- Light and dark mode, on computer and phone

## Not finished yet

- Store records are saved only in the browser, not in the database (except supermarket prices when signed in)
- AI receipt reading and chat: the screens are ready, but no AI model is connected
- Adding new products, recording expenses, and utang payments
- Weekly and monthly reports

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer and [PostgreSQL](https://www.postgresql.org).

1. Install the packages:

   ```
   npm install
   ```

2. Create a file named `.env` with your own values. Never commit it.

   ```
   DATABASE_URL=postgres://USER:PASSWORD@localhost:5432/DATABASE_NAME
   SESSION_SECRET=a-long-random-value
   PORT=3001
   ```

   To make a random value, run:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Create a database, then run this SQL in it:

   ```sql
   CREATE TABLE users (
     id BIGSERIAL PRIMARY KEY,
     full_name TEXT,
     username TEXT NOT NULL UNIQUE,
     email TEXT UNIQUE,
     password_hash TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );

   CREATE TABLE sessions (
     id BIGSERIAL PRIMARY KEY,
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     token_hash TEXT NOT NULL UNIQUE,
     expires_at TIMESTAMPTZ NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );
   ```

   The server creates its other tables by itself.
4. Start it:

   ```
   npm start
   ```

5. Open http://localhost:3001, or the port you set in `.env`.

## Put it online

Sarimi runs on [Render](https://render.com) (the web server) and [Neon](https://neon.com) (the PostgreSQL database). Both have free plans.

1. In Neon, create a project and a database, run the SQL above in its SQL Editor, then copy the connection string.
2. In Render, create a **Web Service** from the GitHub repository:

   | Setting | Value |
   |---|---|
   | Build Command | `npm ci` |
   | Start Command | `npm start` |
   | Health Check Path | `/landing.html` |

3. Add these in the service's **Environment** page. Never put the real values in the code:

   | Key | Value |
   |---|---|
   | `DATABASE_URL` | The Neon connection string |
   | `SESSION_SECRET` | A long random value |
   | `HOST` | `0.0.0.0` |
   | `COOKIE_SECURE` | `1` |

4. Deploy. With auto-deploy on, each push to `main` updates the site.

On the free plan, Render sleeps after 15 minutes without visitors, so the next visit can take about a minute to load. `render.yaml` holds these same settings for Render's Blueprint option.

If your computer and the live site use the same `DATABASE_URL`, they share the same accounts. Use a separate database for testing.

## Google, Microsoft, and GitHub sign-in

Each button appears only after you add that provider's ID and secret to `.env`, then restart the server. The server creates the `social_accounts` table by itself the first time it is needed.

1. Create an app with the provider and give it the matching return address:

   | Provider | Where | Return address (redirect URI) |
   |---|---|---|
   | Google | [Google Cloud console](https://console.cloud.google.com/apis/credentials), OAuth client ID, type "Web application" | `http://localhost:3001/api/auth/social/google/callback` |
   | Microsoft | [Microsoft Entra](https://entra.microsoft.com), App registrations, platform "Web", with personal and work accounts allowed | `http://localhost:3001/api/auth/social/microsoft/callback` |
   | GitHub | [GitHub developer settings](https://github.com/settings/developers), New OAuth App | `http://localhost:3001/api/auth/social/github/callback` |

2. Add the values to `.env`:

   ```
   APP_URL=http://localhost:3001
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   MICROSOFT_CLIENT_ID=
   MICROSOFT_CLIENT_SECRET=
   GITHUB_CLIENT_ID=
   GITHUB_CLIENT_SECRET=
   ```

For a live site, set `APP_URL` to its https address, set `COOKIE_SECURE=1`, and add the live return addresses. Create a separate GitHub app for the live site.

## Project files

| File | What it does |
|---|---|
| `server.js` | Web server and accounts |
| `social-login.js` | Google, Microsoft, and GitHub sign-in |
| `market-prices.js` | Saves supermarket prices per account (creates its `market_prices` table by itself) |
| `landing.html`, `login.html`, `signup.html` | Public pages |
| `pages.js` | Theme switch and the sign-up and login forms on the public pages |
| `index.html`, `script.js` | The app |
| `products.js` | Product list |
| `style.css`, `marketing.css` | Design |
| `images/`, `fonts/` | Artwork and font |
| `render.yaml` | Optional Render settings |

## License and credits

Copyright (c) 2026 Chezen Anaydos. All rights reserved. This project is **not open source**: you may look at the code, but you need written permission to use or copy it. See [LICENSE](LICENSE).

- Font, packages, and brand names: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- What the app stores: [PRIVACY.md](PRIVACY.md)

Product names and trademarks belong to their owners. This project is not affiliated with them.
