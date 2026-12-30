<img src="images/mari-badge.svg" width="96" alt="Mari, the Sarimi mascot">

# Sarimi

A store manager for sari-sari stores: sales, stock, utang, and daily finances in one place.

**Status:** version 0.4, still in development. Not ready for real store records yet.

## Features

- **Home:** daily totals, charts, best sellers, and low stock alerts
- **POS:** cash, GCash, and utang sales
- **Inventory:** stock levels, Stock in, and Stock out
- **Products:** A to Z catalog, with double-click editing for cost and selling price
- **Groceries:** log what you bought by camera, picture, or typing
- **Finance and History:** sales summaries and past records
- **Accounts:** sign up and log in, or try the app without an account
- Light and dark mode, on computer and phone

## Not finished yet

- Store records are saved only in the browser, not in the database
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

## Project files

| File | What it does |
|---|---|
| `server.js` | Web server and accounts |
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
