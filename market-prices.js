// Supermarket prices saved to an account. Each account sees only its own.
const MAX_PRICES_PER_REQUEST = 40;
const MAX_PRICE = 1000000;

// Returns a clean { productId, store, price, at }, or null when something is wrong.
function readPrice(item) {
    const { productId, store, price, at } = item || {};
    if (typeof productId !== 'string' || !/^[\w.-]{1,80}$/.test(productId)) return null;
    if (typeof store !== 'string' || typeof price !== 'number') return null;
    const storeName = store.trim().replace(/\s+/g, ' ');
    if (!storeName || storeName.length > 40 || storeName.includes('\0')) return null;
    const rounded = Math.round(price * 100) / 100;
    if (!(rounded > 0 && rounded <= MAX_PRICE)) return null;
    const time = typeof at === 'string' ? Date.parse(at) : NaN;
    if (!(time > 0)) return null;
    // A device clock that runs ahead must not make a price look newer than today.
    return { productId, store: storeName, price: rounded, at: new Date(Math.min(time, Date.now())) };
}

module.exports = function addMarketPrices(app, { pool, currentUser }) {
    // Adds one new table and leaves the others as they are.
    let tableReady = null;
    function ensureTable() {
        if (!tableReady) {
            tableReady = pool.query(
                `CREATE TABLE IF NOT EXISTS market_prices (
                    user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    product_id text NOT NULL,
                    store text NOT NULL,
                    price numeric(10, 2) NOT NULL CHECK (price > 0),
                    noted_at timestamptz NOT NULL,
                    PRIMARY KEY (user_id, product_id, store, noted_at)
                )`
            ).catch((err) => {
                tableReady = null;
                throw err;
            });
        }
        return tableReady;
    }

    // Runs a route only for a signed-in user, with the table ready.
    function signedIn(action) {
        return async (req, res) => {
            res.setHeader('Cache-Control', 'no-store');
            try {
                const user = await currentUser(req);
                if (!user) return res.status(401).json({ error: 'You are signed out. Log in again to use your saved prices.' });
                await ensureTable();
                return await action(req, res, user.id);
            } catch (err) {
                console.error('Supermarket prices failed:', err.message);
                return res.status(500).json({ error: 'Could not reach your saved prices. Try again.' });
            }
        };
    }

    // The newest price of each product at each supermarket, oldest first.
    app.get('/api/market-prices', signedIn(async (req, res, userId) => {
        const result = await pool.query(
            `SELECT * FROM (
                SELECT DISTINCT ON (product_id, store) product_id, store, price, noted_at
                FROM market_prices
                WHERE user_id = $1
                ORDER BY product_id, store, noted_at DESC
             ) AS newest
             ORDER BY noted_at`,
            [userId]
        );
        res.json({
            prices: result.rows.map((row) => ({
                productId: row.product_id,
                store: row.store,
                price: Number(row.price),
                at: row.noted_at
            }))
        });
    }));

    app.post('/api/market-prices', signedIn(async (req, res, userId) => {
        const items = req.body?.prices;
        if (!Array.isArray(items) || items.length === 0 || items.length > MAX_PRICES_PER_REQUEST) {
            return res.status(400).json({ error: `Send 1 to ${MAX_PRICES_PER_REQUEST} prices at a time.` });
        }
        const prices = items.map(readPrice);
        if (prices.includes(null)) return res.status(400).json({ error: 'One of the prices is not valid.' });
        // One statement, so either every price is saved or none. Sending the same price twice is harmless.
        await pool.query(
            `INSERT INTO market_prices (user_id, product_id, store, price, noted_at)
             SELECT $1, * FROM unnest($2::text[], $3::text[], $4::numeric[], $5::timestamptz[])
             ON CONFLICT DO NOTHING`,
            [
                userId,
                prices.map((item) => item.productId),
                prices.map((item) => item.store),
                prices.map((item) => item.price),
                prices.map((item) => item.at)
            ]
        );
        return res.status(201).json({ ok: true });
    }));

    app.delete('/api/market-prices', signedIn(async (req, res, userId) => {
        const { productId, store } = req.body || {};
        if (typeof productId !== 'string' || typeof store !== 'string') {
            return res.status(400).json({ error: 'Choose the price to remove.' });
        }
        await pool.query(
            'DELETE FROM market_prices WHERE user_id = $1 AND product_id = $2 AND store = $3',
            [userId, productId, store]
        );
        return res.json({ ok: true });
    }));
};
