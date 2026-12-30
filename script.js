/* ==========================================================================
   Sarimi - draft front end
   Layout-only prototype. Everything below runs in the browser with sample
   data. Nothing is saved yet; refreshing the page resets the draft.
   ========================================================================== */

(() => {
    'use strict';

    // ----------------------------------------------------------------------
    // Sample data (placeholder values for checking the layout)
    // ----------------------------------------------------------------------

    const CATEGORIES = [
        'Beverages',
        'Canned & Dairy',
        'Condiments',
        'Fresh Goods',
        'Household',
        'Instant Noodles',
        'Personal Care',
        'Snacks'
    ];

    const products = [
        { id: 'p1', name: 'Lucky Me Pancit Canton Original 60g', category: 'Instant Noodles', unit: 'pack', price: 17.00, cost: 14.50, stock: 48, reorder: 12, barcode: 'ZS-0001', image: 'images/p1-pancit-canton.svg', demand: 'top' },
        { id: 'p2', name: 'Kopiko 3-in-1 Coffee 20g', category: 'Beverages', unit: 'sachet', price: 8.00, cost: 6.50, stock: 72, reorder: 20, barcode: 'ZS-0002', image: 'images/p2-kopiko-coffee.svg', demand: 'top' },
        { id: 'p3', name: 'Coca-Cola Mismo 300ml', category: 'Beverages', unit: 'bottle', price: 22.00, cost: 18.50, stock: 24, reorder: 12, barcode: 'ZS-0003', image: 'images/p3-coca-cola-mismo.svg', demand: 'favorite' },
        { id: 'p4', name: 'Piattos Cheese 40g', category: 'Snacks', unit: 'pack', price: 17.00, cost: 13.75, stock: 36, reorder: 10, barcode: 'ZS-0004', image: 'images/p4-piattos-cheese.svg', demand: 'favorite' },
        { id: 'p5', name: 'Tide Bar Original 125g', category: 'Household', unit: 'bar', price: 9.50, cost: 7.75, stock: 60, reorder: 15, barcode: 'ZS-0005', image: 'images/p5-tide-bar.svg', demand: 'regular' },
        { id: 'p6', name: 'Safeguard Pure White 60g', category: 'Personal Care', unit: 'bar', price: 42.00, cost: 36.00, stock: 14, reorder: 6, barcode: 'ZS-0006', image: 'images/p6-safeguard-soap.svg', demand: 'regular' },
        { id: 'p7', name: 'Angel Evaporada 370ml', category: 'Canned & Dairy', unit: 'can', price: 38.00, cost: 32.50, stock: 8, reorder: 12, barcode: 'ZS-0007', image: 'images/p7-angel-evaporada.svg', demand: 'regular' },
        { id: 'p8', name: 'Datu Puti Soy Sauce 385ml', category: 'Condiments', unit: 'bottle', price: 24.00, cost: 19.50, stock: 4, reorder: 8, barcode: 'ZS-0008', image: 'images/p8-datu-puti-soy-sauce.svg', demand: 'regular' },
        { id: 'p9', name: 'Bear Brand Powdered Milk 33g', category: 'Beverages', unit: 'sachet', price: 13.00, cost: 10.50, stock: 0, reorder: 24, barcode: 'ZS-0009', image: 'images/p9-bear-brand-milk.svg', demand: 'favorite' },
        { id: 'p10', name: 'SkyFlakes Crackers 25g', category: 'Snacks', unit: 'pack', price: 8.50, cost: 6.75, stock: 50, reorder: 15, barcode: 'ZS-0010', image: 'images/p10-skyflakes-crackers.svg', demand: 'top' },
        { id: 'p11', name: 'Downy Sunrise Fresh 27ml', category: 'Household', unit: 'sachet', price: 9.00, cost: 7.25, stock: 80, reorder: 24, barcode: 'ZS-0011', image: 'images/p11-downy-sachet.svg', demand: 'favorite' },
        { id: 'p12', name: 'Egg, Medium', category: 'Fresh Goods', unit: 'piece', price: 9.00, cost: 7.50, stock: 42, reorder: 30, barcode: 'ZS-0012', image: 'images/p12-egg-medium.svg', demand: 'favorite' },
        { id: 'p13', name: 'Surf Cherry Blossom 65g', category: 'Household', unit: 'sachet', price: 8.00, cost: 6.25, stock: 10, reorder: 20, barcode: 'ZS-0013', image: 'images/p13-surf-cherry-blossom.svg', demand: 'regular' }
    ];

    // Sales already made today, oldest first.
    const transactions = [
        { id: 'ZS-1001', time: '7:42 AM', payment: 'Cash', items: [{ productId: 'p1', qty: 2 }, { productId: 'p2', qty: 1 }] },
        { id: 'ZS-1002', time: '8:05 AM', payment: 'GCash', items: [{ productId: 'p3', qty: 1 }, { productId: 'p4', qty: 1 }] },
        { id: 'ZS-1003', time: '8:21 AM', payment: 'Cash', items: [{ productId: 'p10', qty: 2 }, { productId: 'p2', qty: 2 }] },
        { id: 'ZS-1004', time: '9:03 AM', payment: 'Utang', customer: 'Aling Nena', items: [{ productId: 'p1', qty: 3 }, { productId: 'p5', qty: 2 }] },
        { id: 'ZS-1005', time: '9:34 AM', payment: 'Cash', items: [{ productId: 'p6', qty: 1 }, { productId: 'p11', qty: 2 }] },
        { id: 'ZS-1006', time: '10:02 AM', payment: 'GCash', items: [{ productId: 'p7', qty: 1 }, { productId: 'p8', qty: 1 }] },
        { id: 'ZS-1007', time: '10:18 AM', payment: 'Cash', items: [{ productId: 'p12', qty: 6 }, { productId: 'p10', qty: 1 }] },
        { id: 'ZS-1008', time: '10:40 AM', payment: 'GCash', items: [{ productId: 'p2', qty: 3 }, { productId: 'p4', qty: 2 }] },
        { id: 'ZS-1009', time: '11:05 AM', payment: 'Cash', items: [{ productId: 'p11', qty: 3 }, { productId: 'p5', qty: 1 }] },
        { id: 'ZS-1010', time: '11:28 AM', payment: 'Utang', customer: 'Mang Tony', items: [{ productId: 'p3', qty: 2 }, { productId: 'p4', qty: 1 }, { productId: 'p10', qty: 1 }] },
        { id: 'ZS-1011', time: '11:52 AM', payment: 'Cash', items: [{ productId: 'p1', qty: 1 }, { productId: 'p2', qty: 1 }, { productId: 'p10', qty: 2 }] },
        { id: 'ZS-1012', time: '12:14 PM', payment: 'GCash', items: [{ productId: 'p3', qty: 1 }, { productId: 'p6', qty: 1 }] }
    ];

    const expenses = [
        { description: 'Transportation to palengke', category: 'Transport', amount: 30.00 },
        { description: 'Plastic bags and packaging', category: 'Supplies', amount: 25.00 },
        { description: 'Ice for the cooler', category: 'Store supplies', amount: 20.00 }
    ];

    const utangCustomers = [
        { name: 'Aling Nena', lastPurchase: 'Today, 9:03 AM', balance: 155.00 },
        { name: 'Mang Tony', lastPurchase: 'Today, 11:28 AM', balance: 219.50 },
        { name: 'Kuya Jomar', lastPurchase: 'Yesterday', balance: 85.00 }
    ];

    // Sample grocery runs for the History layout.
    const groceryHistory = [
        { when: 'Today, 6:20 AM', item: 'Cooking oil 1L', qty: '4 bottles', source: 'Palengke', cost: 260.00 },
        { when: 'Today, 6:20 AM', item: 'White sugar 1kg', qty: '5 packs', source: 'Palengke', cost: 375.00 },
        { when: 'Yesterday, 5:40 PM', item: 'Eggs, medium', qty: '60 pieces', source: 'Supplier', cost: 420.00 },
        { when: 'Yesterday, 5:40 PM', item: 'Coffee and shampoo sachets', qty: '1 box', source: 'Wholesaler', cost: 860.00 },
        { when: 'Dec 14, 7:10 AM', item: 'Plastic bags, assorted', qty: '3 packs', source: 'Palengke', cost: 180.00 }
    ];

    const stockMovements = [
        { time: '7:10 AM', productId: 'p9', type: 'out', qty: 6, note: 'Expired stock pulled out' },
        { time: '7:15 AM', productId: 'p1', type: 'in', qty: 24, note: 'Supplier delivery' },
        { time: '7:20 AM', productId: 'p2', type: 'in', qty: 50, note: 'Supplier delivery' },
        { time: '9:10 AM', productId: 'p13', type: 'in', qty: 12, note: 'Repacked from big pack' }
    ];

    const PAYMENT_METHODS = ['Cash', 'GCash', 'Utang'];
    const GCASH_QR_KEY = 'zen-store-gcash-qr';
    const HISTORY_LAYOUT_KEY = 'zen-store-history-layout';
    const THEME_KEY = 'zen-store-theme';

    // ----------------------------------------------------------------------
    // Small helpers
    // ----------------------------------------------------------------------

    const view = document.getElementById('view');
    const appEl = document.querySelector('.app');
    const navToggleEl = document.getElementById('nav-toggle');
    const toastEl = document.getElementById('toast');
    const dialogEl = document.getElementById('product-dialog');
    const productForm = document.getElementById('product-form');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const createAccountLink = document.getElementById('sidebar-create-account');

    const PESO = '\u20B1';
    const DASH = '\u2014';

    function peso(value) {
        return PESO + Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function wholeNumber(value) {
        return Number(value).toLocaleString('en-US');
    }

    function percent(value, digits = 1) {
        return Number(value).toFixed(digits) + '%';
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    const UNIT_PLURALS = {
        piece: 'pieces',
        pack: 'packs',
        sachet: 'sachets',
        bottle: 'bottles',
        can: 'cans',
        bar: 'bars',
        kilo: 'kilos'
    };

    function unitLabel(unit, qty) {
        if (qty === 1) return unit;
        return UNIT_PLURALS[unit] || unit + 's';
    }

    function findProduct(id) {
        return products.find((product) => product.id === id);
    }

    function stockStatus(product) {
        if (product.stock <= 0) return 'out';
        if (product.stock <= product.reorder) return 'low';
        return 'ok';
    }

    const STATUS_META = {
        ok: { label: 'In stock', badge: 'badge-ok' },
        low: { label: 'Low stock', badge: 'badge-low' },
        out: { label: 'Out of stock', badge: 'badge-out' }
    };

    function statusBadge(product) {
        const meta = STATUS_META[stockStatus(product)];
        return `<span class="badge ${meta.badge}">${meta.label}</span>`;
    }

    function paymentBadge(payment) {
        const classes = { Cash: 'badge-soft', GCash: 'badge-info', Utang: 'badge-low' };
        return `<span class="badge ${classes[payment] || 'badge-soft'}">${escapeHtml(payment)}</span>`;
    }

    const DEMAND_META = {
        top: { label: 'Top seller', badge: 'badge-top' },
        favorite: { label: 'Customer favorite', badge: 'badge-fav' },
        regular: { label: 'Regular seller', badge: 'badge-soft' }
    };

    function demandBadge(product) {
        const meta = DEMAND_META[product.demand] || DEMAND_META.regular;
        return `<span class="badge ${meta.badge}">${meta.label}</span>`;
    }

    function statCard(label, value, sub, valueClass = '') {
        return `
            <div class="stat-card">
                <div class="stat-label">${label}</div>
                <div class="stat-value ${valueClass}">${value}</div>
                <div class="stat-sub">${sub}</div>
            </div>`;
    }

    function searchIcon() {
        return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
    }

    function loadGcashQr() {
        try {
            const saved = window.localStorage.getItem(GCASH_QR_KEY);
            return saved && /^data:image\//.test(saved) ? saved : null;
        } catch {
            return null;
        }
    }

    function loadHistoryLayout() {
        try {
            const saved = window.localStorage.getItem(HISTORY_LAYOUT_KEY);
            return saved === 'rows' ? 'rows' : 'columns';
        } catch {
            return 'columns';
        }
    }

    function loadTheme() {
        try {
            return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
        } catch {
            return 'light';
        }
    }

    // ----------------------------------------------------------------------
    // Derived numbers for today (kept in one place so pages agree)
    // ----------------------------------------------------------------------

    function transactionTotal(transaction) {
        return transaction.items.reduce((sum, item) => {
            const product = findProduct(item.productId);
            return sum + (product ? product.price * item.qty : 0);
        }, 0);
    }

    function transactionCost(transaction) {
        return transaction.items.reduce((sum, item) => {
            const product = findProduct(item.productId);
            return sum + (product ? product.cost * item.qty : 0);
        }, 0);
    }

    function getTodaySummary() {
        const byPayment = { Cash: 0, GCash: 0, Utang: 0 };
        const byCategory = {};
        let sales = 0;
        let cogs = 0;

        transactions.forEach((transaction) => {
            const total = transactionTotal(transaction);
            sales += total;
            cogs += transactionCost(transaction);
            byPayment[transaction.payment] = (byPayment[transaction.payment] || 0) + total;

            transaction.items.forEach((item) => {
                const product = findProduct(item.productId);
                if (!product) return;
                byCategory[product.category] = (byCategory[product.category] || 0) + product.price * item.qty;
            });
        });

        const expenseTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const utangTotal = utangCustomers.reduce((sum, customer) => sum + customer.balance, 0);

        return {
            count: transactions.length,
            sales,
            cogs,
            expenseTotal,
            netIncome: sales - cogs - expenseTotal,
            utangTotal,
            byPayment,
            byCategory
        };
    }

    // ----------------------------------------------------------------------
    // State
    // ----------------------------------------------------------------------

    const state = {
        route: 'home',
        navMode: 'full',
        pos: { query: '', cart: [], payment: 'Cash', tendered: '', utangName: '', utangAmount: '' },
        inventory: { query: '', status: 'all' },
        products: { query: '', category: 'All' },
        finance: { view: 'data' },
        history: { layout: loadHistoryLayout() },
        theme: loadTheme(),
        account: { gcashQr: loadGcashQr(), user: null, authLoading: true }
    };

    // ----------------------------------------------------------------------
    // Theme: light (default) or dark
    // ----------------------------------------------------------------------

    function applyTheme() {
        document.documentElement.dataset.theme = state.theme;
    }

    function setTheme(theme) {
        if (theme !== 'light' && theme !== 'dark') return;
        if (state.theme === theme) return;

        state.theme = theme;
        try {
            window.localStorage.setItem(THEME_KEY, theme);
        } catch {
            /* Theme still applies for this visit if storage is blocked. */
        }
        applyTheme();
        render();
        toast(theme === 'light' ? 'Light mode on.' : 'Dark mode on.');
    }

    // ----------------------------------------------------------------------
    // Navigation modes: full -> icons only -> hidden -> full
    // ----------------------------------------------------------------------

    const NAV_TOGGLE_META = {
        full: {
            label: 'Show navigation as icons only',
            icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="m16 10-2 2 2 2"/></svg>'
        },
        icons: {
            label: 'Hide navigation',
            icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.3-2.3 3.5"/><path d="M6.3 6.8C4.5 8.1 3.3 9.9 2.5 12c1 2.5 4.5 7 9.5 7 1.4 0 2.7-.3 3.8-.9"/></svg>'
        },
        hidden: {
            label: 'Show full navigation',
            icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>'
        }
    };

    function applyNavMode() {
        if (appEl) {
            appEl.classList.toggle('nav-icons', state.navMode === 'icons');
            appEl.classList.toggle('nav-hidden', state.navMode === 'hidden');
        }
        if (!navToggleEl) return;

        const meta = NAV_TOGGLE_META[state.navMode] || NAV_TOGGLE_META.full;
        navToggleEl.innerHTML = meta.icon;
        navToggleEl.setAttribute('aria-label', meta.label);
        navToggleEl.title = meta.label;
    }

    // ----------------------------------------------------------------------
    // Pages
    // ----------------------------------------------------------------------

    function renderHome() {
        const summary = getTodaySummary();
        const lowCount = products.filter((product) => stockStatus(product) === 'low').length;
        const outCount = products.filter((product) => stockStatus(product) === 'out').length;
        const restock = products
            .filter((product) => stockStatus(product) !== 'ok')
            .sort((a, b) => a.stock - b.stock);
        const latest = transactions.slice().reverse().slice(0, 7);

        const recentRows = latest.map((transaction) => {
            const itemSummary = transaction.items
                .map((item) => {
                    const product = findProduct(item.productId);
                    return product ? `${product.name} x${item.qty}` : '';
                })
                .filter(Boolean);
            const itemsText = itemSummary.length > 2
                ? `${itemSummary.slice(0, 2).join(', ')} +${itemSummary.length - 2} more`
                : itemSummary.join(', ');

            return `
                <tr>
                    <td class="nowrap"><span class="cell-main">${transaction.id}</span></td>
                    <td class="nowrap muted">${transaction.time}</td>
                    <td><div class="txn-items">${itemsText}</div></td>
                    <td>${paymentBadge(transaction.payment)}${transaction.customer ? `<div class="cell-sub">${escapeHtml(transaction.customer)}</div>` : ''}</td>
                    <td class="num num-strong">${peso(transactionTotal(transaction))}</td>
                </tr>`;
        }).join('');

        const alertRows = restock.map((product) => {
            const status = stockStatus(product);
            return `
                <div class="alert-item">
                    <div>
                        <div class="alert-name">${escapeHtml(product.name)}</div>
                        <div class="alert-meta">${escapeHtml(product.category)} &middot; reorder at ${product.reorder}</div>
                    </div>
                    <div class="alert-right">
                        <span class="alert-qty">${product.stock} ${unitLabel(product.unit, product.stock)} left</span>
                        <span class="badge ${STATUS_META[status].badge}">${STATUS_META[status].label}</span>
                    </div>
                </div>`;
        }).join('');

        return `
            <section class="stats-grid" aria-label="Today at a glance">
                ${statCard("Today's sales", peso(summary.sales), `${summary.count} transactions today`)}
                ${statCard('Gross profit', peso(summary.sales - summary.cogs), 'Sales minus cost of items sold')}
                ${statCard('Low stock', String(lowCount), `${outCount} ${outCount === 1 ? 'item' : 'items'} out of stock`, lowCount > 0 ? 'is-warn' : '')}
                ${statCard('Utang to collect', peso(summary.utangTotal), `${utangCustomers.length} customers with a balance`)}
            </section>

            <div class="grid-2 asymmetric">
                <section class="card" aria-label="Recent transactions">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Recent transactions</h2>
                            <p class="card-sub">Latest sales recorded at the counter today.</p>
                        </div>
                        <a class="card-link" href="#/pos">Open POS &rarr;</a>
                    </div>
                    <div class="table-wrap">
                        <table class="data">
                            <thead>
                                <tr>
                                    <th>Receipt</th>
                                    <th>Time</th>
                                    <th>Items</th>
                                    <th>Payment</th>
                                    <th class="num">Total</th>
                                </tr>
                            </thead>
                            <tbody>${recentRows}</tbody>
                        </table>
                    </div>
                </section>

                <section class="card" aria-label="Low stock alerts">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Low stock alerts</h2>
                            <p class="card-sub">Items at or below their reorder level.</p>
                        </div>
                        <span class="badge badge-low">${restock.length} to restock</span>
                    </div>
                    <div class="alert-list">${alertRows}</div>
                    <p class="card-footnote"><a class="card-link" href="#/inventory">Go to Inventory &rarr;</a></p>
                </section>
            </div>`;
    }

    function getPosCatalogView() {
        const { query, cart } = state.pos;
        const q = query.trim().toLowerCase();
        const inCart = new Map(cart.map((item) => [item.productId, item.qty]));

        const visibleProducts = products.filter((product) => {
            if (!q) return true;
            return product.name.toLowerCase().includes(q)
                || product.category.toLowerCase().includes(q)
                || product.barcode.toLowerCase().includes(q);
        });

        const productCards = visibleProducts.map((product) => {
            const status = stockStatus(product);
            const stockClass = status === 'low' ? ' is-low' : status === 'out' ? ' is-out' : '';
            const stockText = status === 'out' ? 'Out of stock' : `${product.stock} ${unitLabel(product.unit, product.stock)} left`;
            const cartQty = inCart.get(product.id) || 0;
            const categoryText = cartQty > 0 ? `${product.category} \u00B7 ${cartQty} in cart` : product.category;

            return `
                <button type="button" class="pos-product" data-action="add-to-cart" data-id="${product.id}" ${product.stock <= 0 ? 'disabled' : ''} title="${escapeHtml(product.name)}">
                    <img class="pos-product-img" src="${product.image}" alt="" width="52" height="52" loading="lazy">
                    <span class="pos-product-info">
                        <span class="pos-product-name">${escapeHtml(product.name)}</span>
                        <span class="pos-product-cat">${escapeHtml(categoryText)}</span>
                        <span class="pos-product-foot">
                            <span class="pos-product-price">${peso(product.price)}</span>
                            <span class="pos-product-stock${stockClass}">${stockText}</span>
                        </span>
                    </span>
                </button>`;
        }).join('');

        return { visibleProducts, productCards };
    }

    function cartTotal() {
        return state.pos.cart.reduce((sum, item) => {
            const product = findProduct(item.productId);
            return sum + (product ? product.price * item.qty : 0);
        }, 0);
    }

    function renderPOS() {
        const { query, cart, payment, tendered, utangName, utangAmount } = state.pos;
        const { visibleProducts, productCards } = getPosCatalogView();

        const cartRows = cart.map((item) => {
            const product = findProduct(item.productId);
            if (!product) return '';
            return `
                <div class="cart-item">
                    <img class="cart-item-img" src="${product.image}" alt="" width="64" height="64">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${escapeHtml(product.name)}</div>
                        <div class="cart-item-price">${peso(product.price)} each</div>
                    </div>
                    <div class="cart-item-total">${peso(product.price * item.qty)}</div>
                    <div class="cart-item-controls">
                        <div class="qty-stepper">
                            <button type="button" class="qty-btn" data-action="cart-dec" data-id="${product.id}" aria-label="Remove one ${escapeHtml(product.name)}">&minus;</button>
                            <span class="qty-value">${item.qty}</span>
                            <button type="button" class="qty-btn" data-action="cart-inc" data-id="${product.id}" aria-label="Add one ${escapeHtml(product.name)}">+</button>
                        </div>
                        <button type="button" class="link-btn" data-action="cart-remove" data-id="${product.id}">Remove</button>
                    </div>
                </div>`;
        }).join('');

        const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
        const total = cartTotal();

        let change = null;
        if (tendered !== '') {
            const received = Number(tendered);
            if (Number.isFinite(received)) change = received - total;
        }
        let changeText = DASH;
        let changeClass = '';
        if (change !== null) {
            if (change < 0) {
                changeText = `Short ${peso(-change)}`;
                changeClass = ' is-negative';
            } else {
                changeText = peso(change);
            }
        }

        const paymentButtons = PAYMENT_METHODS.map((method) => `
            <button type="button" class="pay-btn ${payment === method ? 'active' : ''}" data-action="set-payment" data-method="${method}" aria-pressed="${payment === method}">${method}</button>
        `).join('');

        let paymentExtra = '';
        if (payment === 'Cash') {
            paymentExtra = `
                <div class="tendered-row">
                    <label for="pos-tendered">Cash received</label>
                    <input id="pos-tendered" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00" value="${escapeHtml(tendered)}">
                </div>
                <div class="summary-row">
                    <span>Change</span>
                    <span id="pos-change" class="summary-value${changeClass}">${changeText}</span>
                </div>`;
        } else if (payment === 'GCash') {
            paymentExtra = state.account.gcashQr
                ? `
                <div class="gcash-pay">
                    <div class="gcash-qr-frame">
                        <img src="${escapeHtml(state.account.gcashQr)}" alt="Saved GCash QR code" width="180" height="180">
                    </div>
                    <div class="gcash-pay-title">Scan to pay with GCash</div>
                    <div class="gcash-pay-amount">Amount due <strong>${peso(total)}</strong></div>
                    <p class="pos-hint">Ask the customer to scan this QR code using the GCash app.</p>
                    <a class="card-link" href="#/account">Change QR in Account &rarr;</a>
                </div>`
                : `
                <div class="gcash-empty">
                    <div class="gcash-empty-title">No GCash QR code yet</div>
                    <p class="pos-hint">Upload your GCash QR code in Account and it will show here when GCash is selected.</p>
                    <a class="btn btn-sm" href="#/account">Add QR in Account</a>
                </div>`;
        } else {
            const utangRaw = utangAmount === '' ? total.toFixed(2) : utangAmount;
            const utangValue = Number(utangRaw);
            const paidNow = total - utangValue;
            let utangNote = `${peso(total)} will be added to the customer's utang.`;
            let utangNoteClass = '';

            if (cart.length === 0) {
                utangNote = 'Add items to the cart first.';
            } else if (!Number.isFinite(utangValue)) {
                utangNote = 'Enter how much of the total is utang.';
                utangNoteClass = ' is-warn';
            } else if (utangValue <= 0) {
                utangNote = 'Enter an amount greater than zero.';
                utangNoteClass = ' is-warn';
            } else if (utangValue > total) {
                utangNote = `Utang cannot be more than the ${peso(total)} total.`;
                utangNoteClass = ' is-warn';
            } else if (paidNow > 0) {
                utangNote = `${peso(paidNow)} paid now, ${peso(utangValue)} on utang.`;
            }

            paymentExtra = `
                <div class="utang-fields">
                    <label class="utang-field">
                        <span>Customer name</span>
                        <input id="pos-utang-name" type="text" maxlength="60" placeholder="Who is taking the utang?" autocomplete="off" value="${escapeHtml(utangName)}">
                    </label>
                    <label class="utang-field">
                        <span>Utang amount</span>
                        <input id="pos-utang-amount" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00" value="${escapeHtml(utangRaw)}">
                    </label>
                    <p id="pos-utang-note" class="utang-note${utangNoteClass}">${escapeHtml(utangNote)}</p>
                </div>`;
        }

        return `
            <div class="pos-layout">
                <section class="card pos-catalog" aria-label="Products">
                    <div class="search-box">
                        ${searchIcon()}
                        <input id="pos-search" type="search" placeholder="Search product or scan barcode..." aria-label="Search products" value="${escapeHtml(query)}" autocomplete="off">
                    </div>
                    <div id="pos-results">
                        ${visibleProducts.length > 0
                            ? `<div class="pos-grid">${productCards}</div>`
                            : '<div class="empty-state">No products match your search. Try another product name.</div>'}
                    </div>
                </section>

                <aside class="card cart" aria-label="Current sale">
                    <div class="cart-main">
                    <div class="cart-head">
                        <div>
                            <h2 class="card-title">Current sale</h2>
                            <p class="card-sub">${cartCount} ${cartCount === 1 ? 'item' : 'items'} in the cart</p>
                        </div>
                        <button type="button" class="link-btn" data-action="clear-cart" ${cart.length === 0 ? 'disabled' : ''}>Clear cart</button>
                    </div>

                    ${cart.length > 0
                        ? `<div class="cart-list">${cartRows}</div>`
                        : '<div class="empty-state">No items yet.<br>Tap a product to add it to this sale.</div>'}
                    </div>

                    <div class="cart-side">
                    <div class="cart-summary">
                        <div class="summary-row"><span>Subtotal</span><span class="summary-value">${peso(total)}</span></div>
                        <div class="summary-row total"><span>Total</span><span class="summary-value">${peso(total)}</span></div>
                        <div class="pay-label">Payment method</div>
                        <div class="pay-methods" role="group" aria-label="Payment method">${paymentButtons}</div>
                        ${paymentExtra}
                    </div>

                    <button type="button" class="btn btn-primary btn-block" data-action="complete-sale" ${cart.length === 0 ? 'disabled' : ''}>Complete sale &middot; ${peso(total)}</button>
                    <p class="pos-hint">Draft layout: completing a sale does not deduct stock or record income yet.</p>
                    </div>
                </aside>
            </div>`;
    }

    function updatePOSCatalog() {
        const { visibleProducts, productCards } = getPosCatalogView();
        const results = document.getElementById('pos-results');
        if (results) {
            results.innerHTML = visibleProducts.length > 0
                ? `<div class="pos-grid">${productCards}</div>`
                : '<div class="empty-state">No products match your search. Try another product name.</div>';
            results.scrollTop = 0;
        }
    }

    // On computer screens the POS page never scrolls. The cart adds columns,
    // then uses smaller rows, until it fits. The product list scrolls in its card.
    const posFitScreen = window.matchMedia('(min-width: 1021px) and (min-height: 520px)');

    function fitGrid(grid, layouts) {
        const count = grid.children.length;
        const fits = () => grid.scrollHeight <= grid.clientHeight + 1;
        const apply = (rows, size) => {
            grid.style.gridTemplateRows = `repeat(${rows}, auto)`;
            grid.dataset.size = String(size);
        };

        for (const { cols, size } of layouts) {
            let rows = Math.ceil(count / cols);
            apply(rows, size);
            if (!fits()) continue;

            // Fill each column to the bottom before the next one starts.
            while (cols > 1 && rows < count) {
                apply(rows + 1, size);
                if (!fits()) {
                    apply(rows, size);
                    break;
                }
                rows += 1;
            }
            return;
        }

        // Too many to fit at a readable size: this list alone scrolls.
        const last = layouts[layouts.length - 1];
        apply(Math.ceil(count / last.cols), last.size);
    }

    function fitPOS() {
        const cartList = view.querySelector('.cart-list');
        if (!cartList) return;

        if (!posFitScreen.matches) {
            cartList.style.gridTemplateRows = '';
            delete cartList.dataset.size;
            return;
        }

        const gap = 8;
        const layouts = [];
        [260, 215, 165].forEach((minWidth, size) => {
            const maxCols = Math.max(1, Math.floor((cartList.clientWidth + gap) / (minWidth + gap)));
            for (let cols = 1; cols <= maxCols; cols += 1) layouts.push({ cols, size });
        });
        fitGrid(cartList, layouts);
    }

    function updatePOSChange() {
        const display = document.getElementById('pos-change');
        if (!display) return;

        const { tendered } = state.pos;
        const total = cartTotal();

        let change = null;
        if (tendered !== '') {
            const received = Number(tendered);
            if (Number.isFinite(received)) change = received - total;
        }

        let text = DASH;
        let className = 'summary-value';
        if (change !== null) {
            if (change < 0) {
                text = `Short ${peso(-change)}`;
                className += ' is-negative';
            } else {
                text = peso(change);
            }
        }

        display.textContent = text;
        display.className = className;
    }

    function updatePOSUtangNote() {
        const note = document.getElementById('pos-utang-note');
        if (!note) return;

        const total = cartTotal();
        const raw = state.pos.utangAmount === '' ? String(total) : state.pos.utangAmount;
        const value = Number(raw);
        const paidNow = total - value;
        let text = `${peso(total)} will be added to the customer's utang.`;
        let warn = false;

        if (state.pos.cart.length === 0) {
            text = 'Add items to the cart first.';
        } else if (!Number.isFinite(value)) {
            text = 'Enter how much of the total is utang.';
            warn = true;
        } else if (value <= 0) {
            text = 'Enter an amount greater than zero.';
            warn = true;
        } else if (value > total) {
            text = `Utang cannot be more than the ${peso(total)} total.`;
            warn = true;
        } else if (paidNow > 0) {
            text = `${peso(paidNow)} paid now, ${peso(value)} on utang.`;
        }

        note.textContent = text;
        note.classList.toggle('is-warn', warn);
    }

    function getInventoryView() {
        const { query, status } = state.inventory;
        const q = query.trim().toLowerCase();

        const filtered = products.filter((product) => {
            const productStatus = stockStatus(product);
            const matchesQuery = !q
                || product.name.toLowerCase().includes(q)
                || product.category.toLowerCase().includes(q)
                || product.barcode.toLowerCase().includes(q);
            const matchesStatus = status === 'all' || productStatus === status;
            return matchesQuery && matchesStatus;
        });

        const rows = filtered.map((product) => `
            <tr>
                <td>
                    <div class="product-cell">
                        <img class="product-thumb" src="${product.image}" alt="" width="40" height="40" loading="lazy">
                        <div>
                            <div class="cell-main">${escapeHtml(product.name)}</div>
                            <div class="cell-sub">${escapeHtml(product.barcode)}</div>
                        </div>
                    </div>
                </td>
                <td class="muted">${escapeHtml(product.category)}</td>
                <td class="nowrap"><span class="num-strong">${product.stock}</span> <span class="muted">${unitLabel(product.unit, product.stock)}</span></td>
                <td>${product.reorder}</td>
                <td>${statusBadge(product)}</td>
                <td class="num">${peso(product.cost * product.stock)}</td>
            </tr>`).join('');

        return { filtered, rows };
    }

    function updateInventoryResults() {
        const { filtered, rows } = getInventoryView();
        const count = document.getElementById('inventory-count');
        if (count) count.textContent = `${filtered.length} of ${products.length} products shown`;
        const tbody = document.getElementById('inventory-rows');
        if (tbody) {
            tbody.innerHTML = rows || '<tr><td colspan="6"><div class="empty-state">No inventory items match those filters.</div></td></tr>';
        }
    }

    function renderInventory() {
        const { query, status } = state.inventory;
        const { filtered, rows } = getInventoryView();

        const counts = {
            all: products.length,
            ok: products.filter((product) => stockStatus(product) === 'ok').length,
            low: products.filter((product) => stockStatus(product) === 'low').length,
            out: products.filter((product) => stockStatus(product) === 'out').length
        };
        counts.restock = counts.low + counts.out;

        const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
        const stockValue = products.reduce((sum, product) => sum + product.cost * product.stock, 0);

        const statusFilters = [
            ['all', 'All'],
            ['ok', 'In stock'],
            ['low', 'Low stock'],
            ['out', 'Out of stock']
        ];

        const statusChips = statusFilters.map(([key, label]) => `
            <button type="button" class="chip ${status === key ? 'active' : ''}" data-action="set-inventory-status" data-status="${key}" aria-pressed="${status === key}">${label} (${counts[key]})</button>
        `).join('');

        const movementRows = stockMovements.slice().reverse().map((movement) => {
            const product = findProduct(movement.productId);
            const isIn = movement.type === 'in';
            return `
                <tr>
                    <td class="nowrap muted">${movement.time}</td>
                    <td>${product
                        ? `<div class="product-cell"><img class="product-thumb product-thumb-sm" src="${product.image}" alt="" width="32" height="32" loading="lazy"><span class="cell-main">${escapeHtml(product.name)}</span></div>`
                        : '<span class="cell-main">Unknown product</span>'}</td>
                    <td><span class="badge ${isIn ? 'badge-ok' : 'badge-low'}">${isIn ? 'Stock in' : 'Stock out'}</span></td>
                    <td class="num num-strong ${isIn ? 'text-ok' : 'text-low'}">${isIn ? '+' : '-'}${movement.qty} ${product ? unitLabel(product.unit, movement.qty) : ''}</td>
                    <td class="muted">${escapeHtml(movement.note)}</td>
                </tr>`;
        }).join('');

        return `
            <section class="stats-grid" aria-label="Inventory summary">
                ${statCard('Products tracked', wholeNumber(products.length), `${CATEGORIES.length} categories`)}
                ${statCard('Units on hand', wholeNumber(totalUnits), 'Across all products')}
                ${statCard('Stock value at cost', peso(stockValue), 'What your current stock is worth')}
                ${statCard('Needs restocking', String(counts.restock), `${counts.low} low, ${counts.out} out of stock`, counts.restock > 0 ? 'is-warn' : '')}
            </section>

            <div class="toolbar">
                <div class="toolbar-group">
                    <span class="muted">Stock levels update when sales, deliveries, and adjustments are recorded.</span>
                </div>
                <div class="toolbar-group">
                    <button type="button" class="btn btn-sm" data-action="draft" data-message="Draft layout: recording stock in is not wired up yet.">+ Stock in</button>
                    <button type="button" class="btn btn-sm" data-action="draft" data-message="Draft layout: recording stock out is not wired up yet.">- Stock out</button>
                </div>
            </div>

            <section class="card" aria-label="Stock levels">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Stock levels</h2>
                        <p class="card-sub" id="inventory-count">${filtered.length} of ${products.length} products shown</p>
                    </div>
                </div>
                <div class="filters">
                    <div class="search-box">
                        ${searchIcon()}
                        <input id="inventory-search" type="search" placeholder="Search inventory..." aria-label="Search inventory" value="${escapeHtml(query)}" autocomplete="off">
                    </div>
                    <div class="chips" role="group" aria-label="Filter by stock status">${statusChips}</div>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>On hand</th>
                                <th>Reorder at</th>
                                <th>Status</th>
                                <th class="num">Stock value</th>
                            </tr>
                        </thead>
                        <tbody id="inventory-rows">
                            ${rows || '<tr><td colspan="6"><div class="empty-state">No inventory items match those filters.</div></td></tr>'}
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="card" aria-label="Recent stock movements">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Recent stock movements</h2>
                        <p class="card-sub">Deliveries, pull-outs, and adjustments recorded today.</p>
                    </div>
                    <span class="badge badge-soft">${stockMovements.length} movements</span>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Product</th>
                                <th>Movement</th>
                                <th class="num">Quantity</th>
                                <th>Note</th>
                            </tr>
                        </thead>
                        <tbody>${movementRows}</tbody>
                    </table>
                </div>
            </section>`;
    }

    function getProductsView() {
        const { query, category } = state.products;
        const q = query.trim().toLowerCase();

        const filtered = products.filter((product) => {
            const matchesCategory = category === 'All' || product.category === category;
            const matchesQuery = !q
                || product.name.toLowerCase().includes(q)
                || product.category.toLowerCase().includes(q)
                || product.barcode.toLowerCase().includes(q);
            return matchesCategory && matchesQuery;
        });

        const rows = filtered.map((product) => `
            <tr>
                <td>
                    <div class="product-cell">
                        <img class="product-thumb" src="${product.image}" alt="" width="40" height="40" loading="lazy">
                        <div>
                            <div class="cell-main">${escapeHtml(product.name)}</div>
                            <div class="cell-sub">${escapeHtml(product.barcode)}</div>
                        </div>
                    </div>
                </td>
                <td class="muted">${escapeHtml(product.category)}</td>
                <td class="muted">${escapeHtml(product.unit)}</td>
                <td class="num">${peso(product.cost)}</td>
                <td class="num num-strong">${peso(product.price)}</td>
                <td>${demandBadge(product)}</td>
            </tr>`).join('');

        return { filtered, rows };
    }

    function updateProductResults() {
        const { filtered, rows } = getProductsView();
        const count = document.getElementById('products-count');
        if (count) count.textContent = `${filtered.length} of ${products.length} products shown`;
        const tbody = document.getElementById('products-rows');
        if (tbody) {
            tbody.innerHTML = rows || '<tr><td colspan="6"><div class="empty-state">No products match those filters.</div></td></tr>';
        }
    }

    function renderProducts() {
        const { query, category } = state.products;
        const { filtered, rows } = getProductsView();

        const topSellerCount = products.filter((product) => product.demand === 'top').length;
        const favoriteCount = products.filter((product) => product.demand === 'favorite').length;

        const categoryOptions = ['All', ...CATEGORIES].map((name) => `
            <option value="${escapeHtml(name)}" ${category === name ? 'selected' : ''}>${name === 'All' ? 'All categories' : escapeHtml(name)}</option>
        `).join('');

        return `
            <section class="stats-grid" aria-label="Product summary">
                ${statCard('Total products', wholeNumber(products.length), 'Items in your catalog')}
                ${statCard('Categories', wholeNumber(CATEGORIES.length), 'Groups used across the store')}
                ${statCard('Top sellers', wholeNumber(topSellerCount), 'Fast-moving items customers ask for', topSellerCount > 0 ? 'is-warn' : '')}
                ${statCard('Customer favorites', wholeNumber(favoriteCount), 'Items customers keep coming back for')}
            </section>

            <section class="card" aria-label="Product catalog">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Product catalog</h2>
                        <p class="card-sub"><span id="products-count">${filtered.length} of ${products.length} products shown</span> &middot; saved items ready to add to Inventory</p>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" data-action="open-product-dialog">+ Add product</button>
                </div>
                <div class="filters">
                    <div class="search-box">
                        ${searchIcon()}
                        <input id="products-search" type="search" placeholder="Search products or barcode..." aria-label="Search products" value="${escapeHtml(query)}" autocomplete="off">
                    </div>
                    <select id="products-category-select" class="select" aria-label="Filter by category">${categoryOptions}</select>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Unit</th>
                                <th class="num">Cost</th>
                                <th class="num">Selling price</th>
                                <th>Customer demand</th>
                            </tr>
                        </thead>
                        <tbody id="products-rows">
                            ${rows || '<tr><td colspan="6"><div class="empty-state">No products match those filters.</div></td></tr>'}
                        </tbody>
                    </table>
                </div>
            </section>`;
    }

    function renderFinance() {
        const summary = getTodaySummary();
        const netClass = summary.netIncome > 0 ? 'is-positive' : summary.netIncome < 0 ? 'is-negative' : '';
        const view = ['data', 'costs', 'utang'].includes(state.finance.view) ? state.finance.view : 'data';

        const paymentBarClasses = { Cash: '', GCash: 'is-yellow', Utang: 'is-amber' };
        const paymentBars = PAYMENT_METHODS.map((method) => {
            const amount = summary.byPayment[method] || 0;
            const share = summary.sales > 0 ? (amount / summary.sales) * 100 : 0;
            return `
                <div class="bar-row">
                    <div class="bar-top">
                        <span class="bar-name">${method}</span>
                        <span class="bar-value">${peso(amount)}<span class="bar-pct">${percent(share, 0)}</span></span>
                    </div>
                    <div class="bar-track" aria-hidden="true"><div class="bar-fill ${paymentBarClasses[method]}" style="width: ${share.toFixed(1)}%"></div></div>
                </div>`;
        }).join('');

        const categoryBars = Object.entries(summary.byCategory)
            .sort((a, b) => b[1] - a[1])
            .map(([name, amount]) => {
                const share = summary.sales > 0 ? (amount / summary.sales) * 100 : 0;
                return `
                    <div class="bar-row">
                        <div class="bar-top">
                            <span class="bar-name">${escapeHtml(name)}</span>
                            <span class="bar-value">${peso(amount)}<span class="bar-pct">${percent(share, 0)}</span></span>
                        </div>
                        <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width: ${share.toFixed(1)}%"></div></div>
                    </div>`;
            }).join('');

        const expenseRows = expenses.map((expense) => `
            <tr>
                <td class="cell-main">${escapeHtml(expense.description)}</td>
                <td class="muted">${escapeHtml(expense.category)}</td>
                <td class="num">${peso(expense.amount)}</td>
            </tr>`).join('');

        const utangRows = utangCustomers.map((customer) => `
            <tr>
                <td class="cell-main">${escapeHtml(customer.name)}</td>
                <td class="muted">${escapeHtml(customer.lastPurchase)}</td>
                <td class="num"><span class="utang-balance">${peso(customer.balance)}</span></td>
            </tr>`).join('');

        const avgExpense = expenses.length > 0 ? summary.expenseTotal / expenses.length : 0;
        const avgUtang = utangCustomers.length > 0 ? summary.utangTotal / utangCustomers.length : 0;
        const expenseShare = summary.sales > 0 ? (summary.expenseTotal / summary.sales) * 100 : null;

        let content = '';

        if (view === 'costs') {
            content = `
                <section class="stats-grid" aria-label="Today's cost summary">
                    ${statCard('Operating expenses', peso(summary.expenseTotal), `${expenses.length} recorded today`)}
                    ${statCard('Average expense', peso(avgExpense), 'Per recorded expense today')}
                    ${statCard('Share of gross sales', expenseShare === null ? DASH : percent(expenseShare), 'Expenses compared with sales today')}
                </section>

                <section class="card" aria-label="Today's expenses">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Today&rsquo;s expenses</h2>
                            <p class="card-sub">Money spent to keep the store running today.</p>
                        </div>
                    </div>
                    <div class="table-wrap">
                        <table class="data">
                            <thead>
                                <tr>
                                    <th>Description</th>
                                    <th>Category</th>
                                    <th class="num">Amount</th>
                                </tr>
                            </thead>
                            <tbody>${expenseRows || '<tr><td colspan="3"><div class="empty-state">No expenses recorded today.</div></td></tr>'}</tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="2">Total expenses</td>
                                    <td class="num">${peso(summary.expenseTotal)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </section>`;
        } else if (view === 'utang') {
            content = `
                <section class="stats-grid" aria-label="Utang summary">
                    ${statCard('Utang to collect', peso(summary.utangTotal), 'Total unpaid balance', 'is-warn')}
                    ${statCard('Customers with a balance', wholeNumber(utangCustomers.length), 'People who still owe the store')}
                    ${statCard('Average balance', peso(avgUtang), 'Per customer with utang')}
                </section>

                <section class="card" aria-label="Utang to collect">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Utang to collect</h2>
                            <p class="card-sub">Customers with an unpaid balance.</p>
                        </div>
                    </div>
                    <div class="table-wrap">
                        <table class="data">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Last purchase</th>
                                    <th class="num">Balance</th>
                                </tr>
                            </thead>
                            <tbody>${utangRows || '<tr><td colspan="3"><div class="empty-state">Nobody has an unpaid balance today.</div></td></tr>'}</tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="2">Total to collect</td>
                                    <td class="num">${peso(summary.utangTotal)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </section>`;
        } else {
            content = `
                <section class="stats-grid finance-stats" aria-label="Today's finance summary">
                    ${statCard('Gross sales', peso(summary.sales), `${summary.count} sales today`)}
                    ${statCard('Cost of goods sold', peso(summary.cogs), 'Cost of the items sold')}
                    ${statCard('Operating expenses', peso(summary.expenseTotal), `${expenses.length} recorded today`)}
                    ${statCard('Net income', peso(summary.netIncome), 'Sales minus costs and expenses', netClass)}
                    ${statCard('Utang to collect', peso(summary.utangTotal), `${utangCustomers.length} customers with a balance`, 'is-warn')}
                </section>

                <div class="grid-2 stretch">
                    <section class="card" aria-label="Sales by category">
                        <div class="card-head">
                            <div>
                                <h2 class="card-title">Sales by category</h2>
                                <p class="card-sub">Where today&rsquo;s sales came from.</p>
                            </div>
                        </div>
                        <div class="bar-list">${categoryBars || '<div class="empty-state">No sales recorded yet today.</div>'}</div>
                    </section>

                    <section class="card" aria-label="Sales by payment method">
                        <div class="card-head">
                            <div>
                                <h2 class="card-title">Sales by payment method</h2>
                                <p class="card-sub">How customers paid today.</p>
                            </div>
                        </div>
                        <div class="bar-list">${paymentBars}</div>
                    </section>
                </div>`;
        }

        const viewTabs = [
            { id: 'data', label: 'Data' },
            { id: 'costs', label: 'Costs' },
            { id: 'utang', label: 'Utang' }
        ].map((tab) => `
            <button type="button" class="period-btn ${view === tab.id ? 'active' : ''}" data-action="set-finance-view" data-view="${tab.id}" aria-pressed="${view === tab.id}">${tab.label}</button>`).join('');

        return `
            <div class="finance-page">
                <div class="floating-switch" role="group" aria-label="Finance view">
                    ${viewTabs}
                </div>

                <div class="toolbar">
                    <div class="period-switch" role="group" aria-label="Report period">
                        <button type="button" class="period-btn active" aria-pressed="true">Today</button>
                        <button type="button" class="period-btn" data-action="draft" data-message="Draft layout: weekly reports are not built yet.">This week</button>
                        <button type="button" class="period-btn" data-action="draft" data-message="Draft layout: monthly reports are not built yet.">This month</button>
                    </div>
                </div>

                ${content}
            </div>`;
    }

    function renderAI() {
        return `
            <section class="card empty-page" aria-label="AI">
                <div class="empty-page-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8Z"/><path d="M18 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/></svg>
                </div>
                <h2>AI page is empty</h2>
                <p>This is a blank page for now. AI features will be added here later.</p>
            </section>`;
    }

    // How much to buy next: enough to reach twice the reorder level,
    // and never less than one full reorder batch.
    function suggestedRestockQty(product) {
        return Math.max(product.reorder * 2 - product.stock, product.reorder);
    }

    function renderGroceries() {
        const summary = getTodaySummary();
        const paidIn = (summary.byPayment.Cash || 0) + (summary.byPayment.GCash || 0);
        const utangToday = summary.byPayment.Utang || 0;
        const grossProfit = summary.sales - summary.cogs;
        const groceryFund = paidIn - summary.expenseTotal;

        const lowItems = products
            .filter((product) => stockStatus(product) !== 'ok')
            .sort((a, b) => a.stock - b.stock);

        const restockLines = lowItems.map((product) => {
            const qty = suggestedRestockQty(product);
            return { product, qty, cost: product.cost * qty };
        });
        const restockTotal = restockLines.reduce((sum, line) => sum + line.cost, 0);
        const coverage = restockTotal > 0
            ? Math.max(0, Math.min((groceryFund / restockTotal) * 100, 100))
            : 100;
        const shortfall = Math.max(restockTotal - groceryFund, 0);

        const lowRows = restockLines.map((line) => {
            const { product, qty } = line;
            const status = stockStatus(product);
            return `
                <tr>
                    <td>
                        <div class="product-cell">
                            <img class="product-thumb" src="${product.image}" alt="" width="40" height="40" loading="lazy">
                            <div>
                                <div class="cell-main">${escapeHtml(product.name)}</div>
                                <div class="cell-sub">${escapeHtml(product.category)} &middot; reorder at ${product.reorder}</div>
                            </div>
                        </div>
                    </td>
                    <td class="nowrap">
                        <span class="num-strong ${status === 'out' ? 'text-out' : 'text-low'}">${product.stock}</span>
                        <span class="muted">${unitLabel(product.unit, product.stock)} left</span>
                    </td>
                    <td class="nowrap">${qty} ${unitLabel(product.unit, qty)}</td>
                    <td class="num">${peso(line.cost)}</td>
                </tr>`;
        }).join('');

        const todayRuns = groceryHistory.filter((entry) => entry.when.startsWith('Today'));
        const todayRunSpend = todayRuns.reduce((sum, entry) => sum + entry.cost, 0);
        const runRows = todayRuns.map((entry) => `
            <tr>
                <td class="nowrap muted">${escapeHtml(entry.when)}</td>
                <td><span class="cell-main">${escapeHtml(entry.item)}</span></td>
                <td class="nowrap">${escapeHtml(entry.qty)}</td>
                <td class="nowrap muted">${escapeHtml(entry.source)}</td>
                <td class="num num-strong">${peso(entry.cost)}</td>
            </tr>`).join('');

        let coverageNote;
        if (lowItems.length === 0) {
            coverageNote = 'Nothing is low on stock, so no grocery run is needed yet.';
        } else if (shortfall > 0) {
            coverageNote = `Short ${peso(shortfall)} of the ${peso(restockTotal)} low-stock run.`
                + (utangToday > 0
                    ? ` The ${peso(utangToday)} of utang from today would cover part of it once collected.`
                    : '');
        } else {
            coverageNote = `Enough to cover the full ${peso(restockTotal)} low-stock run.`;
        }

        return `
            <section class="stats-grid" aria-label="Groceries summary">
                ${statCard("Today's sales", peso(summary.sales), `${summary.count} sales so far today`)}
                ${statCard('Money gained', peso(paidIn), 'Cash and GCash received, utang not counted')}
                ${statCard('Profit', peso(grossProfit), 'Sales minus the cost of items sold')}
                ${statCard('For groceries', peso(groceryFund), `Money gained minus ${peso(summary.expenseTotal)} expenses`, lowItems.length > 0 && shortfall > 0 ? 'is-warn' : '')}
            </section>

            <div class="grid-2 asymmetric">
                <section class="card" aria-label="Low on stock">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Low on stock</h2>
                            <p class="card-sub">What to buy next and roughly what it will cost.</p>
                        </div>
                        <span class="badge ${lowItems.length > 0 ? 'badge-low' : 'badge-ok'}">${lowItems.length} to restock</span>
                    </div>
                    <div class="table-wrap">
                        <table class="data">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Left</th>
                                    <th>Buy next</th>
                                    <th class="num">Est. cost</th>
                                </tr>
                            </thead>
                            <tbody>${lowRows || '<tr><td colspan="4"><div class="empty-state">Everything is above its reorder level. Nothing needs buying yet.</div></td></tr>'}</tbody>
                            ${restockLines.length > 0 ? `
                            <tfoot>
                                <tr>
                                    <td colspan="3">Estimated low-stock run</td>
                                    <td class="num">${peso(restockTotal)}</td>
                                </tr>
                            </tfoot>` : ''}
                        </table>
                    </div>
                </section>

                <section class="card" aria-label="Money for groceries">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Money for groceries</h2>
                            <p class="card-sub">Cash left today to buy stock again.</p>
                        </div>
                    </div>

                    <div class="fund-hero">
                        <div class="fund-label">Available for the next grocery run</div>
                        <div class="fund-amount">${peso(groceryFund)}</div>
                    </div>

                    <div class="fund-rows">
                        <div class="fund-row">
                            <span>Money gained today</span>
                            <span class="num-strong">${peso(paidIn)}</span>
                        </div>
                        <div class="fund-row">
                            <span>Store expenses</span>
                            <span class="num-strong">&minus;${peso(summary.expenseTotal)}</span>
                        </div>
                        <div class="fund-row is-total">
                            <span>For groceries</span>
                            <span>${peso(groceryFund)}</span>
                        </div>
                    </div>

                    <div class="fund-coverage">
                        <div class="bar-top">
                            <span class="bar-name">Covers the low-stock run</span>
                            <span class="bar-value">${percent(coverage, 0)}<span class="bar-pct">of ${peso(restockTotal)}</span></span>
                        </div>
                        <div class="bar-track" aria-hidden="true"><div class="bar-fill ${coverage < 100 ? 'is-amber' : ''}" style="width: ${coverage.toFixed(1)}%"></div></div>
                        <p class="fund-note">${escapeHtml(coverageNote)}</p>
                    </div>
                </section>
            </div>

            <section class="card" aria-label="Today's grocery runs">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Today&rsquo;s grocery runs</h2>
                        <p class="card-sub">What was already bought for the store today.</p>
                    </div>
                    <span class="badge badge-soft">${peso(todayRunSpend)} spent</span>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>When</th>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Bought from</th>
                                <th class="num">Cost</th>
                            </tr>
                        </thead>
                        <tbody>${runRows || '<tr><td colspan="5"><div class="empty-state">No grocery runs recorded today.</div></td></tr>'}</tbody>
                        ${todayRuns.length > 0 ? `
                        <tfoot>
                            <tr>
                                <td colspan="4">Total spent on groceries today</td>
                                <td class="num">${peso(todayRunSpend)}</td>
                            </tr>
                        </tfoot>` : ''}
                    </table>
                </div>
                <p class="card-footnote">Money for groceries is the cash left after store expenses. It does not subtract what was already bought today, so you can see both side by side.</p>
            </section>`;
    }

    function renderHistory() {
        const layout = state.history.layout;
        const itemSummary = (transaction) => {
            const names = transaction.items
                .map((item) => {
                    const product = findProduct(item.productId);
                    return product ? `${product.name} x${item.qty}` : '';
                })
                .filter(Boolean);
            return names.length > 2
                ? `${names.slice(0, 2).join(', ')} +${names.length - 2} more`
                : names.join(', ');
        };

        const salesRows = transactions.slice().reverse().map((transaction) => `
            <tr>
                <td class="nowrap"><span class="cell-main">${transaction.id}</span></td>
                <td class="nowrap muted">${transaction.time}</td>
                <td>${transaction.customer ? escapeHtml(transaction.customer) : '<span class="muted">Walk-in</span>'}</td>
                <td><div class="txn-items">${itemSummary(transaction)}</div></td>
                <td>${paymentBadge(transaction.payment)}</td>
                <td class="num num-strong">${peso(transactionTotal(transaction))}</td>
            </tr>`).join('');

        const groceryRows = groceryHistory.map((entry) => `
            <tr>
                <td class="nowrap muted">${escapeHtml(entry.when)}</td>
                <td><span class="cell-main">${escapeHtml(entry.item)}</span></td>
                <td class="nowrap">${escapeHtml(entry.qty)}</td>
                <td class="nowrap muted">${escapeHtml(entry.source)}</td>
                <td class="num num-strong">${peso(entry.cost)}</td>
            </tr>`).join('');

        const paymentRows = transactions.slice().reverse().map((transaction) => {
            const isPaid = transaction.payment !== 'Utang';
            return `
                <tr>
                    <td class="nowrap muted">${transaction.time}</td>
                    <td>${transaction.customer ? escapeHtml(transaction.customer) : '<span class="muted">Walk-in</span>'}</td>
                    <td>${paymentBadge(transaction.payment)}</td>
                    <td><span class="badge ${isPaid ? 'badge-ok' : 'badge-low'}">${isPaid ? 'Paid' : 'Unpaid'}</span></td>
                    <td class="num num-strong">${peso(transactionTotal(transaction))}</td>
                </tr>`;
        }).join('');

        return `
            <div class="history-page">
                <div class="history-layout-bar">
                    <div class="period-switch" role="group" aria-label="History layout">
                        <button type="button" class="period-btn ${layout === 'rows' ? 'active' : ''}" data-action="set-history-layout" data-layout="rows" aria-pressed="${layout === 'rows'}" title="Stack the three histories">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.2"/><rect x="3" y="15" width="18" height="5" rx="1.2"/></svg>
                            Rows
                        </button>
                        <button type="button" class="period-btn ${layout === 'columns' ? 'active' : ''}" data-action="set-history-layout" data-layout="columns" aria-pressed="${layout === 'columns'}" title="Show the three histories side by side">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1.2"/><rect x="10" y="4" width="5" height="16" rx="1.2"/><rect x="17" y="4" width="4" height="16" rx="1.2"/></svg>
                            Columns
                        </button>
                    </div>
                </div>

                <div class="history-sections is-${layout}">
                    <section class="card" aria-label="Customer history">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Customer history</h2>
                        <p class="card-sub">Sales recorded at the counter and who bought them.</p>
                    </div>
                    <span class="badge badge-soft">${transactions.length} sales</span>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>Receipt</th>
                                <th>Time</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Payment</th>
                                <th class="num">Total</th>
                            </tr>
                        </thead>
                        <tbody>${salesRows}</tbody>
                    </table>
                </div>
            </section>

            <section class="card" aria-label="Grocery history">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Grocery history</h2>
                        <p class="card-sub">Grocery runs and supplies bought for the store.</p>
                    </div>
                    <span class="badge badge-soft">Sample entries</span>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>When</th>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Bought from</th>
                                <th class="num">Cost</th>
                            </tr>
                        </thead>
                        <tbody>${groceryRows}</tbody>
                    </table>
                </div>
            </section>

            <section class="card" aria-label="Payment history">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Payment history</h2>
                        <p class="card-sub">How each recent sale was paid.</p>
                    </div>
                    <span class="badge badge-soft">${transactions.length} payments</span>
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Customer</th>
                                <th>Method</th>
                                <th>Status</th>
                                <th class="num">Amount</th>
                            </tr>
                        </thead>
                        <tbody>${paymentRows}</tbody>
                    </table>
                </div>
            </section>
                </div>
            </div>`;
    }

    function renderAccount() {
        const qr = state.account.gcashQr;
        const theme = state.theme;

        const sunIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2"/><path d="M12 19.5v2"/><path d="M4.6 4.6 6 6"/><path d="M18 18l1.4 1.4"/><path d="M2.5 12h2"/><path d="M19.5 12h2"/><path d="M4.6 19.4 6 18"/><path d="M18 6l1.4-1.4"/></svg>';
        const moonIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>';
        const checkIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

        const themeOption = (value, name, sub, swatchClass, icon) => `
            <button type="button" class="theme-option ${theme === value ? 'active' : ''}" data-action="set-theme" data-theme="${value}" aria-pressed="${theme === value}">
                <span class="theme-swatch ${swatchClass}" aria-hidden="true">${icon}</span>
                <span class="theme-option-info">
                    <span class="theme-option-name">${name}</span>
                    <span class="theme-option-sub">${sub}</span>
                </span>
                <span class="theme-check" aria-hidden="true">${checkIcon}</span>
            </button>`;

        const accountCard = state.account.authLoading ? '' : state.account.user ? `
            <section class="card account-auth-card" aria-label="Your account">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Your account</h2>
                        <p class="card-sub">Signed in as ${escapeHtml(state.account.user.fullName || state.account.user.username)}</p>
                    </div>
                    <button type="button" class="btn" data-action="auth-logout">Sign out</button>
                </div>
            </section>` : '';

        return `
            ${accountCard}

            <section class="card account-appearance-card" aria-label="Appearance">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Appearance</h2>
                        <p class="card-sub">Choose how Sarimi looks. It applies to every page and stays saved in this browser on this device.</p>
                    </div>
                    <span class="badge badge-soft">${theme === 'light' ? 'Light mode' : 'Dark mode'}</span>
                </div>
                <div class="theme-options" role="group" aria-label="Theme">
                    ${themeOption('light', 'Light mode', 'Bright background, dark text', 'theme-swatch-light', sunIcon)}
                    ${themeOption('dark', 'Dark mode', 'Charcoal background, light text', 'theme-swatch-dark', moonIcon)}
                </div>
            </section>

            <section class="card account-qr-card" aria-label="GCash QR code">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">GCash QR code</h2>
                        <p class="card-sub">Add the QR code from your GCash app so customers can scan it at POS when paying with GCash.</p>
                    </div>
                    <span class="badge ${qr ? 'badge-ok' : 'badge-soft'}">${qr ? 'QR saved' : 'No QR yet'}</span>
                </div>

                <div class="qr-account">
                    <div class="qr-preview ${qr ? '' : 'is-empty'}">
                        ${qr
                            ? `<img src="${escapeHtml(qr)}" alt="Saved GCash QR code">`
                            : `<div class="qr-placeholder" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3"/><path d="M14 20h3"/><path d="M20 20h.01"/></svg>
                                </div>
                                <span class="qr-placeholder-text">Your QR code will show here</span>`}
                    </div>

                    <div class="qr-account-info">
                        <h3 class="qr-account-title">${qr ? 'Your GCash QR code is ready' : 'Upload your GCash QR code'}</h3>
                        <p class="qr-account-text">${qr
                            ? 'It now appears in POS as soon as GCash is selected as the payment method.'
                            : 'Choose a saved QR image from your phone or computer. Once uploaded, it appears in POS when GCash is selected.'}</p>

                        <input id="gcash-qr-input" class="sr-only" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml">
                        <div class="qr-actions">
                            <label for="gcash-qr-input" class="btn ${qr ? '' : 'btn-primary'}">${qr ? 'Replace QR image' : 'Choose QR image'}</label>
                            ${qr ? '<button type="button" class="btn btn-ghost" data-action="remove-gcash-qr">Remove QR</button>' : ''}
                        </div>
                        <p class="qr-note">Images up to 1.5 MB. The QR is saved in this browser on this device only.</p>
                    </div>
                </div>
            </section>`;
    }

    // ----------------------------------------------------------------------
    // Routing and rendering
    // ----------------------------------------------------------------------

    const ROUTES = {
        home: { title: 'Home' },
        pos: { title: 'POS' },
        inventory: { title: 'Inventory' },
        products: { title: 'Products' },
        groceries: { title: 'Groceries' },
        finance: { title: 'Finance' },
        ai: { title: 'AI' },
        history: { title: 'History' },
        account: { title: 'Account' }
    };

    const PAGES = {
        home: renderHome,
        pos: renderPOS,
        inventory: renderInventory,
        products: renderProducts,
        groceries: renderGroceries,
        finance: renderFinance,
        ai: renderAI,
        history: renderHistory,
        account: renderAccount
    };

    function routeFromHash() {
        const match = location.hash.match(/^#\/?([a-z]+)/i);
        const route = match ? match[1].toLowerCase() : 'home';
        return ROUTES[route] ? route : 'home';
    }

    function render() {
        const active = document.activeElement;
        const focusId = active && active.id && view.contains(active) ? active.id : null;
        let caret = null;
        if (focusId) {
            try {
                if (typeof active.selectionStart === 'number') caret = active.selectionStart;
            } catch {
                caret = null;
            }
        }

        const route = ROUTES[state.route] ? state.route : 'home';
        const meta = ROUTES[route];

        document.title = `Sarimi - ${meta.title}`;

        navLinks.forEach((link) => {
            const isActive = link.dataset.route === route;
            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });

        const oldResults = document.getElementById('pos-results');
        const oldCartList = view.querySelector('.cart-list');
        const resultsScroll = oldResults ? oldResults.scrollTop : 0;
        const cartScroll = oldCartList ? oldCartList.scrollTop : 0;
        const oldCartCount = oldCartList ? oldCartList.children.length : 0;

        view.dataset.page = route;
        view.innerHTML = PAGES[route]();

        if (route === 'pos') {
            fitPOS();
            const results = document.getElementById('pos-results');
            const cartList = view.querySelector('.cart-list');
            if (results) results.scrollTop = resultsScroll;
            if (cartList && posFitScreen.matches) {
                const added = oldCartCount > 0 && cartList.children.length > oldCartCount;
                cartList.scrollTop = added ? cartList.scrollHeight : cartScroll;
            }
        }

        if (focusId) {
            const field = document.getElementById(focusId);
            if (field && view.contains(field)) {
                field.focus({ preventScroll: true });
                if (caret !== null && typeof field.setSelectionRange === 'function') {
                    try {
                        field.setSelectionRange(caret, caret);
                    } catch {
                        // Some input types (like number) do not support caret positions.
                    }
                }
            }
        }
    }

    function syncSidebarAccountLink() {
        if (createAccountLink) {
            createAccountLink.hidden = state.account.authLoading || Boolean(state.account.user);
        }
    }

    async function loadCurrentUser() {
        try {
            const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Could not check sign-in status.');
            state.account.user = data.user || null;
        } catch (error) {
            state.account.user = null;
        } finally {
            state.account.authLoading = false;
            syncSidebarAccountLink();
            if (state.route === 'account') render();
        }
    }

    function handleRouteChange() {
        state.route = routeFromHash();
        window.scrollTo(0, 0);
        render();
    }

    // ----------------------------------------------------------------------
    // Toasts
    // ----------------------------------------------------------------------

    let toastTimer = null;

    function toast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    // ----------------------------------------------------------------------
    // Account: GCash QR code
    // ----------------------------------------------------------------------

    const MAX_QR_BYTES = 1.5 * 1024 * 1024;

    function handleGcashQrFile(file) {
        if (!file) return;

        if (!file.type || !file.type.startsWith('image/')) {
            toast('Please choose an image file for the GCash QR code.');
            return;
        }

        if (file.size > MAX_QR_BYTES) {
            toast('That image is larger than 1.5 MB. Please choose a smaller QR image.');
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const dataUrl = String(reader.result || '');
            if (!/^data:image\//.test(dataUrl)) {
                toast('That file does not look like an image. Please choose a QR image.');
                return;
            }

            try {
                window.localStorage.setItem(GCASH_QR_KEY, dataUrl);
            } catch {
                toast('Could not save that QR image in this browser. Try a smaller image.');
                return;
            }

            state.account.gcashQr = dataUrl;
            render();
            toast('GCash QR saved. It will show on POS when GCash is selected.');
        };

        reader.onerror = () => toast('Could not read that image. Please try another file.');
        reader.readAsDataURL(file);
    }

    function removeGcashQr() {
        try {
            window.localStorage.removeItem(GCASH_QR_KEY);
        } catch {
            // Storage may be blocked; clearing the page state still removes it for this session.
        }
        state.account.gcashQr = null;
        render();
        toast('GCash QR removed from Account and POS.');
    }

    // ----------------------------------------------------------------------
    // POS cart actions
    // ----------------------------------------------------------------------

    function addToCart(productId) {
        const product = findProduct(productId);
        if (!product) return;

        if (product.stock <= 0) {
            toast(`${product.name} is out of stock.`);
            return;
        }

        const existing = state.pos.cart.find((item) => item.productId === productId);
        const currentQty = existing ? existing.qty : 0;

        if (currentQty + 1 > product.stock) {
            toast(`Only ${product.stock} ${unitLabel(product.unit, product.stock)} of ${product.name} in stock.`);
            return;
        }

        if (existing) existing.qty += 1;
        else state.pos.cart.push({ productId, qty: 1 });

        render();
    }

    function changeCartQty(productId, delta) {
        const item = state.pos.cart.find((entry) => entry.productId === productId);
        if (!item) return;

        const product = findProduct(productId);
        const nextQty = item.qty + delta;

        if (nextQty <= 0) {
            state.pos.cart = state.pos.cart.filter((entry) => entry.productId !== productId);
            render();
            return;
        }

        if (product && nextQty > product.stock) {
            toast(`Only ${product.stock} ${unitLabel(product.unit, product.stock)} of ${product.name} in stock.`);
            return;
        }

        item.qty = nextQty;
        render();
    }

    function removeFromCart(productId) {
        state.pos.cart = state.pos.cart.filter((entry) => entry.productId !== productId);
        render();
    }

    // ----------------------------------------------------------------------
    // Event handlers
    // ----------------------------------------------------------------------

    document.addEventListener('click', (event) => {
        const target = event.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;

        switch (action) {
            case 'add-to-cart':
                addToCart(target.dataset.id);
                break;
            case 'cart-inc':
                changeCartQty(target.dataset.id, 1);
                break;
            case 'cart-dec':
                changeCartQty(target.dataset.id, -1);
                break;
            case 'cart-remove':
                removeFromCart(target.dataset.id);
                break;
            case 'clear-cart':
                state.pos.cart = [];
                state.pos.tendered = '';
                state.pos.utangName = '';
                state.pos.utangAmount = '';
                render();
                break;
            case 'set-payment':
                state.pos.payment = target.dataset.method;
                render();
                break;
            case 'cycle-nav':
                state.navMode = state.navMode === 'full' ? 'icons' : state.navMode === 'icons' ? 'hidden' : 'full';
                applyNavMode();
                break;
            case 'set-finance-view':
                state.finance.view = target.dataset.view;
                render();
                break;
            case 'set-history-layout': {
                state.history.layout = target.dataset.layout === 'columns' ? 'columns' : 'rows';
                try {
                    window.localStorage.setItem(HISTORY_LAYOUT_KEY, state.history.layout);
                } catch {
                    /* Layout still applies for this visit. */
                }
                render();
                break;
            }
            case 'set-theme':
                setTheme(target.dataset.theme);
                break;
            case 'auth-logout':
                fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
                    .then(async (response) => {
                        const data = await response.json().catch(() => ({}));
                        if (!response.ok) throw new Error(data.error || 'Could not sign out.');
                        state.account.user = null;
                        syncSidebarAccountLink();
                        render();
                        toast('Signed out.');
                    })
                    .catch((error) => toast(error.message || 'Could not sign out.'));
                break;
            case 'remove-gcash-qr':
                removeGcashQr();
                break;
            case 'complete-sale': {
                if (state.pos.payment === 'Utang') {
                    const name = state.pos.utangName.trim();
                    const total = cartTotal();
                    const amount = state.pos.utangAmount === '' ? total : Number(state.pos.utangAmount);

                    if (!name) {
                        toast('Add the customer\'s name for this utang.');
                        break;
                    }
                    if (!Number.isFinite(amount) || amount <= 0) {
                        toast('Enter how much of the total is utang.');
                        break;
                    }
                    if (amount > total) {
                        toast(`Utang cannot be more than the ${peso(total)} total.`);
                        break;
                    }

                    toast(`Draft layout: utang for ${name} set at ${peso(amount)}. Checkout is not wired to stock and finance yet.`);
                    break;
                }
                toast('Draft layout: checkout is not wired to stock and finance yet.');
                break;
            }
            case 'set-inventory-status':
                state.inventory.status = target.dataset.status;
                render();
                break;
            case 'open-product-dialog':
                if (dialogEl) dialogEl.showModal();
                break;
            case 'close-product-dialog':
                if (dialogEl) dialogEl.close();
                break;
            case 'draft':
                toast(target.dataset.message || 'Draft layout: this button is not wired up yet.');
                break;
            default:
                break;
        }
    });

    document.addEventListener('input', (event) => {
        const target = event.target;

        if (target.id === 'pos-search') {
            state.pos.query = target.value;
            updatePOSCatalog();
        } else if (target.id === 'pos-tendered') {
            state.pos.tendered = target.value;
            updatePOSChange();
        } else if (target.id === 'pos-utang-name') {
            state.pos.utangName = target.value;
        } else if (target.id === 'pos-utang-amount') {
            state.pos.utangAmount = target.value;
            updatePOSUtangNote();
        } else if (target.id === 'inventory-search') {
            state.inventory.query = target.value;
            updateInventoryResults();
        } else if (target.id === 'products-search') {
            state.products.query = target.value;
            updateProductResults();
        }
    });

    document.addEventListener('change', (event) => {
        const target = event.target;

        if (target.id === 'products-category-select') {
            state.products.category = target.value;
            updateProductResults();
        } else if (target.id === 'gcash-qr-input') {
            handleGcashQrFile(target.files && target.files[0]);
            target.value = '';
        }
    });

    if (productForm) {
        productForm.addEventListener('submit', (event) => {
            event.preventDefault();
            productForm.reset();
            if (dialogEl) dialogEl.close();
            toast('Draft layout: saving products is not wired up yet.');
        });
    }

    if (dialogEl) {
        dialogEl.addEventListener('click', (event) => {
            if (event.target === dialogEl) dialogEl.close();
        });
    }

    // ----------------------------------------------------------------------
    // Start
    // ----------------------------------------------------------------------

    window.addEventListener('storage', (event) => {
        if (event.key === THEME_KEY) {
            state.theme = loadTheme();
            applyTheme();
            if (state.route === 'account') render();
            return;
        }
        if (event.key !== GCASH_QR_KEY) return;
        state.account.gcashQr = loadGcashQr();
        if (state.route === 'account' || state.route === 'pos') render();
    });

    const categorySelect = document.getElementById('product-category-select');
    if (categorySelect) {
        CATEGORIES.forEach((name) => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            categorySelect.appendChild(option);
        });
    }

    state.route = routeFromHash();
    window.addEventListener('hashchange', handleRouteChange);
    applyTheme();
    applyNavMode();
    syncSidebarAccountLink();
    render();
    // Fit the POS again when the window or the sidebar changes size.
    new ResizeObserver(() => {
        if (state.route === 'pos') fitPOS();
    }).observe(view);
    if (document.fonts) {
        document.fonts.ready.then(() => {
            if (state.route === 'pos') fitPOS();
        });
    }
    loadCurrentUser();
})();
