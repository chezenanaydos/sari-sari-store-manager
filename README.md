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

2. Copy `.env.example` to `.env` and fill in your values. Never commit `.env`.
3. In your database, create the two tables the server uses:
   - `users`: `id`, `full_name`, `username` (unique), `email` (unique, optional), `password_hash`
   - `sessions`: `user_id`, `token_hash`, `expires_at`
4. Start it:

   ```
   npm start
   ```

5. Open http://localhost:3001, or the port you set in `.env`.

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
| `index.html`, `script.js` | The app |
| `products.js` | Product list |
| `style.css`, `marketing.css` | Design |
| `images/`, `fonts/` | Artwork and font |

## License and credits

Copyright (c) 2026 Chezen Anaydos. All rights reserved. This project is **not open source**: you may look at the code, but you need written permission to use or copy it. See [LICENSE](LICENSE).

- Font, packages, and brand names: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- What the app stores: [PRIVACY.md](PRIVACY.md)

Product names and trademarks belong to their owners. This project is not affiliated with them.
