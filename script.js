/* ==========================================================================
   Sarimi - draft front end
   Starts with sample data. Completing a sale in POS updates stock, finance,
   utang, groceries, and history, and saves them in this browser.
   ========================================================================== */

(() => {
    'use strict';

    // ----------------------------------------------------------------------
    // Sample data (placeholder values for checking the layout)
    // ----------------------------------------------------------------------

    // CATEGORIES and products come from products.js.

    // Sample sales, oldest first. They count as today's until the first real sale is saved.
    const sampleTransactions = [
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

    const sampleExpenses = [
        { description: 'Transportation to palengke', category: 'Transport', amount: 30.00 },
        { description: 'Plastic bags and packaging', category: 'Supplies', amount: 25.00 },
        { description: 'Ice for the cooler', category: 'Store supplies', amount: 20.00 }
    ];

    const sampleUtangCustomers = [
        { name: 'Aling Nena', time: '9:03 AM', balance: 155.00 },
        { name: 'Mang Tony', time: '11:28 AM', balance: 219.50 },
        { name: 'Kuya Jomar', daysAgo: 1, time: '4:15 PM', balance: 85.00 }
    ];

    // Sample grocery runs for the History layout.
    const sampleGroceryHistory = [
        { time: '6:20 AM', item: 'Cooking oil 1L', qty: '4 bottles', source: 'Palengke', cost: 260.00 },
        { time: '6:20 AM', item: 'White sugar 1kg', qty: '5 packs', source: 'Palengke', cost: 375.00 },
        { daysAgo: 1, time: '5:40 PM', item: 'Eggs, medium', qty: '60 pieces', source: 'Supplier', cost: 420.00 },
        { daysAgo: 1, time: '5:40 PM', item: 'Coffee and shampoo sachets', qty: '1 box', source: 'Wholesaler', cost: 860.00 },
        { daysAgo: 12, time: '7:10 AM', item: 'Plastic bags, assorted', qty: '3 packs', source: 'Palengke', cost: 180.00 }
    ];

    const sampleStockMovements = [
        { time: '7:10 AM', productId: 'p9', type: 'out', qty: 6, note: 'Expired stock pulled out' },
        { time: '7:15 AM', productId: 'p1', type: 'in', qty: 24, note: 'Supplier delivery' },
        { time: '7:20 AM', productId: 'p2', type: 'in', qty: 50, note: 'Supplier delivery' },
        { time: '9:10 AM', productId: 'p13', type: 'in', qty: 12, note: 'Repacked from big pack' }
    ];

    const PAYMENT_METHODS = ['Cash', 'GCash', 'Utang'];
    const GCASH_QR_KEY = 'zen-store-gcash-qr';
    const HISTORY_LAYOUT_KEY = 'zen-store-history-layout';
    const THEME_KEY = 'zen-store-theme';
    const STORE_DATA_KEY = 'zen-store-data';
    const PRICES_KEY = 'zen-store-prices';
    const MY_PRODUCTS_KEY = 'zen-store-my-products';
    const MARKET_PRICES_KEY = 'zen-store-market-prices';
    const CALCULATOR_KEY = 'zen-store-calculator';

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
        kilo: 'kilos',
        box: 'boxes'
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

    function roundMoney(value) {
        return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
    }

    // ----------------------------------------------------------------------
    // Dates
    // ----------------------------------------------------------------------

    function isSameDay(a, b) {
        return a.getFullYear() === b.getFullYear()
            && a.getMonth() === b.getMonth()
            && a.getDate() === b.getDate();
    }

    function isToday(at) {
        return isSameDay(new Date(at), new Date());
    }

    function formatTime(at) {
        return new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }

    function formatWhen(at) {
        const date = new Date(at);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        let day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (isToday(at)) day = 'Today';
        else if (isSameDay(date, yesterday)) day = 'Yesterday';
        return `${day}, ${formatTime(at)}`;
    }

    // Only the time for today's records, the day as well for older ones.
    function formatRecent(at) {
        return isToday(at) ? formatTime(at) : formatWhen(at);
    }

    // ----------------------------------------------------------------------
    // Store records: one shared set that every page reads from
    // ----------------------------------------------------------------------

    const startingStock = new Map(products.map((product) => [product.id, product.stock]));
    const startingPrices = new Map(products.map(({ id, price, cost }) => [id, { price, cost }]));

    let transactions = [];
    let expenses = [];
    let utangCustomers = [];
    let groceryHistory = [];
    let stockMovements = [];

    // Turns "9:03 AM" into a full date. Never later than now.
    function sampleDate({ daysAgo = 0, time = '6:30 AM' }) {
        const [, hour, minute, half] = time.match(/^(\d+):(\d+) (AM|PM)$/);
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        date.setHours((Number(hour) % 12) + (half === 'PM' ? 12 : 0), Number(minute), 0, 0);
        return new Date(Math.min(date.getTime(), Date.now())).toISOString();
    }

    function useSampleRecords() {
        const dated = (entry) => ({ ...entry, at: sampleDate(entry) });

        products.forEach((product) => { product.stock = startingStock.get(product.id); });
        transactions = sampleTransactions.map((sale) => {
            const items = sale.items.map((item) => {
                const { price, cost } = startingPrices.get(item.productId);
                return { ...item, price, cost };
            });
            const total = roundMoney(items.reduce((sum, item) => sum + item.price * item.qty, 0));
            return { ...dated(sale), items, utang: sale.payment === 'Utang' ? total : 0 };
        });
        expenses = sampleExpenses.map(dated);
        utangCustomers = sampleUtangCustomers.map(dated);
        groceryHistory = sampleGroceryHistory.map(dated);
        stockMovements = sampleStockMovements.map(dated);
    }

    function loadRecords() {
        let saved = null;
        try {
            saved = JSON.parse(window.localStorage.getItem(STORE_DATA_KEY));
        } catch {
            saved = null;
        }

        const lists = ['transactions', 'expenses', 'utangCustomers', 'groceryHistory', 'stockMovements'];
        if (!saved || !saved.stock || !lists.every((name) => Array.isArray(saved[name]))) {
            useSampleRecords();
            return;
        }

        products.forEach((product) => {
            const stock = saved.stock[product.id];
            product.stock = Number.isFinite(stock) ? stock : startingStock.get(product.id);
        });
        ({ transactions, expenses, utangCustomers, groceryHistory, stockMovements } = saved);
    }

    function saveRecords() {
        try {
            window.localStorage.setItem(STORE_DATA_KEY, JSON.stringify({
                stock: Object.fromEntries(products.map((product) => [product.id, product.stock])),
                transactions,
                expenses,
                utangCustomers,
                groceryHistory,
                stockMovements
            }));
            return true;
        } catch {
            return false;
        }
    }

    // Prices edited on the Products page. They replace the ones in products.js.
    function readSavedPrices() {
        try {
            const saved = JSON.parse(window.localStorage.getItem(PRICES_KEY));
            return saved && typeof saved === 'object' ? saved : {};
        } catch {
            return {};
        }
    }

    function loadPrices() {
        const saved = readSavedPrices();
        products.forEach((product) => {
            ['price', 'cost'].forEach((field) => {
                const value = saved[product.id]?.[field];
                product[field] = Number.isFinite(value) ? value : startingPrices.get(product.id)[field];
            });
        });
    }

    function savePrice(product, field, value) {
        product[field] = value;
        try {
            const saved = readSavedPrices();
            saved[product.id] = { ...saved[product.id], [field]: value };
            window.localStorage.setItem(PRICES_KEY, JSON.stringify(saved));
            return true;
        } catch {
            return false;
        }
    }

    // Products this store sells, ticked on the Products page. Inventory, POS, and
    // the restock lists only use these. Kept as { id: true or false }: false was
    // removed, and a missing id was never in the store.
    let myProducts = {};

    function isInStore(product) {
        return myProducts[product.id] === true;
    }

    function storeProducts() {
        return products.filter(isInStore);
    }

    function loadMyProducts() {
        let saved = null;
        try {
            saved = JSON.parse(window.localStorage.getItem(MY_PRODUCTS_KEY));
        } catch {
            saved = null;
        }
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
            myProducts = saved;
        } else {
            // First time: keep everything listed now. Products added to
            // products.js later start unticked.
            myProducts = Object.fromEntries(products.map((product) => [product.id, true]));
            saveMyProducts();
        }
        dropRemovedFromCart();
    }

    function saveMyProducts() {
        try {
            window.localStorage.setItem(MY_PRODUCTS_KEY, JSON.stringify(myProducts));
            return true;
        } catch {
            return false;
        }
    }

    function dropRemovedFromCart() {
        state.pos.cart = state.pos.cart.filter((item) => myProducts[item.productId] === true);
    }

    // Removing keeps the stock count and history, so adding again restores them.
    function setInStore(list, inStore) {
        let saved = true;
        if (inStore) {
            // The count in products.js is only a sample, so new items start at 0.
            const isNew = (product) => !(product.id in myProducts);
            if (list.some(isNew)) {
                loadRecords();
                list.filter(isNew).forEach((product) => { product.stock = 0; });
                saved = saveRecords();
            }
        }
        list.forEach((product) => { myProducts[product.id] = inStore; });
        dropRemovedFromCart();
        return saveMyProducts() && saved;
    }

    function nextReceiptId() {
        const last = transactions.reduce((max, sale) => Math.max(max, Number(sale.id.replace(/\D/g, '')) || 0), 1000);
        return `ZS-${last + 1}`;
    }

    // Records one finished sale everywhere it matters.
    function recordSale({ cart, payment, customer = '', utang = 0 }) {
        const at = new Date().toISOString();
        const id = nextReceiptId();

        // Prices are kept with the sale, so later price changes do not alter old receipts.
        const items = cart.map(({ productId, qty }) => {
            const { price, cost } = findProduct(productId);
            return { productId, qty, price, cost };
        });
        const sale = { id, at, payment, items, utang };
        if (customer) sale.customer = customer;
        transactions.push(sale);

        items.forEach(({ productId, qty }) => {
            findProduct(productId).stock -= qty;
            stockMovements.push({ at, productId, type: 'out', qty, note: `Sale ${id}` });
        });

        if (utang > 0) {
            const known = utangCustomers.find((entry) => entry.name.toLowerCase() === customer.toLowerCase());
            if (known) {
                known.balance = roundMoney(known.balance + utang);
                known.at = at;
                sale.customer = known.name;
            } else {
                utangCustomers.push({ name: customer, at, balance: utang });
            }
        }

        return { sale, saved: saveRecords() };
    }

    // ----------------------------------------------------------------------
    // Derived numbers for today (kept in one place so pages agree)
    // ----------------------------------------------------------------------

    function transactionTotal(transaction) {
        return roundMoney(transaction.items.reduce((sum, item) => sum + item.price * item.qty, 0));
    }

    function transactionCost(transaction) {
        return roundMoney(transaction.items.reduce((sum, item) => sum + item.cost * item.qty, 0));
    }

    function getTodaySummary() {
        const byPayment = { Cash: 0, GCash: 0, Utang: 0 };
        const byCategory = {};
        let sales = 0;
        let cogs = 0;
        const todaySales = transactions.filter((transaction) => isToday(transaction.at));
        const todayExpenses = expenses.filter((expense) => isToday(expense.at));

        todaySales.forEach((transaction) => {
            const total = transactionTotal(transaction);
            sales += total;
            cogs += transactionCost(transaction);
            if (transaction.payment === 'Utang') {
                // The part paid right away counts as cash.
                byPayment.Utang += transaction.utang;
                byPayment.Cash += total - transaction.utang;
            } else {
                byPayment[transaction.payment] += total;
            }

            transaction.items.forEach((item) => {
                const product = findProduct(item.productId);
                if (!product) return;
                byCategory[product.category] = (byCategory[product.category] || 0) + item.price * item.qty;
            });
        });

        const expenseTotal = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const utangTotal = utangCustomers.reduce((sum, customer) => sum + customer.balance, 0);

        return {
            count: todaySales.length,
            todaySales,
            todayExpenses,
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
        pos: { query: '', cart: [], payment: 'Cash', tendered: '', utangName: '', utangAmount: '', lastSale: null },
        inventory: { query: '', status: 'all' },
        products: { query: '', category: 'All', show: 'all' },
        finance: { view: 'data' },
        ai: { store: '', photoUrl: '', rows: [{ id: 1, name: '', qty: '1', total: '' }], nextRow: 1, saved: false, messages: [], draft: '' },
        history: { layout: loadHistoryLayout() },
        theme: loadTheme(),
        account: { gcashQr: loadGcashQr(), user: null, authLoading: true, social: { available: [], connected: [] } }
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

    // ----------------------------------------------------------------------
    // Overview charts
    // ----------------------------------------------------------------------

    function hourLabel(hour) {
        return `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
    }

    function shortPeso(value) {
        return PESO + (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : Math.round(value));
    }

    function chartCard(title, sub, body, link = '') {
        return `
            <section class="card chart-card" aria-label="${title}">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">${title}</h2>
                        <p class="card-sub">${sub}</p>
                    </div>
                    ${link}
                </div>
                ${body}
            </section>`;
    }

    function hourChart(summary) {
        const title = 'Sales by hour';
        if (summary.count === 0) {
            return chartCard(title, 'When customers buy during the day.', '<div class="empty-state">Bars appear here after today\'s first sale.</div>');
        }

        const hours = Array.from({ length: 24 }, () => ({ total: 0, count: 0 }));
        summary.todaySales.forEach((sale) => {
            const slot = hours[new Date(sale.at).getHours()];
            slot.total += transactionTotal(sale);
            slot.count += 1;
        });

        const used = hours.map((slot, hour) => (slot.count > 0 ? hour : -1)).filter((hour) => hour >= 0);
        // Always show at least eight hours, so one sale is not one giant bar.
        let first = used[0];
        const last = Math.min(23, Math.max(used[used.length - 1], first + 7));
        first = Math.min(first, last - 7);

        const peak = hours.reduce((best, slot, hour) => (slot.total > hours[best].total ? hour : best), used[0]);
        const columns = [];
        for (let hour = first; hour <= last; hour += 1) {
            const { total, count } = hours[hour];
            const height = (total / hours[peak].total) * 100;
            columns.push(`
                <div class="hour-col" title="${hourLabel(hour)}: ${peso(total)}, ${count} ${count === 1 ? 'sale' : 'sales'}">
                    <div class="hour-plot">
                        <span class="hour-value">${count > 0 ? shortPeso(total) : ''}</span>
                        <div class="hour-bar ${hour === peak ? 'is-peak' : ''}" style="height: ${count > 0 ? Math.max(height, 3).toFixed(1) : 0}%"></div>
                    </div>
                    <span class="hour-label">${hourLabel(hour).replace(' ', '<br>')}</span>
                </div>`);
        }

        return chartCard(
            title,
            `Busiest at ${hourLabel(peak)}: ${peso(hours[peak].total)} from ${hours[peak].count} ${hours[peak].count === 1 ? 'sale' : 'sales'}.`,
            `<div class="hour-chart">${columns.join('')}</div>`
        );
    }

    function legendRow(name, amount, share, dotClass) {
        return `
            <div class="legend-row">
                <span class="legend-dot ${dotClass}" aria-hidden="true"></span>
                <span class="legend-name">${name}</span>
                <span class="legend-value">${peso(amount)}<span class="bar-pct">${percent(share, 0)}</span></span>
            </div>`;
    }

    function paymentChart(summary) {
        const classes = { Cash: 'is-brand', GCash: 'is-yellow', Utang: 'is-amber' };
        const parts = PAYMENT_METHODS.map((method) => ({
            method,
            amount: summary.byPayment[method],
            share: summary.sales > 0 ? (summary.byPayment[method] / summary.sales) * 100 : 0
        }));

        let start = 0;
        const rings = parts.filter((part) => part.share > 0).map(({ method, share }) => {
            const gap = share < 100 ? 0.8 : 0;
            const ring = `<circle class="donut-part ${classes[method]}" cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="${Math.max(share - gap, 0.4).toFixed(2)} 100" stroke-dashoffset="${(-start).toFixed(2)}"/>`;
            start += share;
            return ring;
        }).join('');

        return chartCard('How customers paid', 'Each payment type\'s share of today\'s sales.', `
            <div class="donut-layout">
                <div class="donut">
                    <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="donut-track" cx="60" cy="60" r="48"/>${rings}</svg>
                    <div class="donut-center"><strong>${shortPeso(summary.sales)}</strong><span>today</span></div>
                </div>
                <div class="legend">${parts.map((part) => legendRow(part.method, part.amount, part.share, classes[part.method])).join('')}</div>
            </div>`);
    }

    function bestSellersChart(summary) {
        const sold = new Map();
        summary.todaySales.forEach((sale) => sale.items.forEach((item) => {
            sold.set(item.productId, (sold.get(item.productId) || 0) + item.qty);
        }));
        const top = [...sold]
            .map(([id, qty]) => ({ product: findProduct(id), qty }))
            .filter((entry) => entry.product)
            .sort((a, b) => b.qty - a.qty)
            .slice(0, 5);

        const rows = top.map(({ product, qty }) => `
            <div class="seller-row">
                <img class="product-thumb" src="${product.image}" alt="" width="40" height="40">
                <div class="bar-row">
                    <div class="bar-top">
                        <span class="bar-name">${escapeHtml(product.name)}</span>
                        <span class="bar-value">${qty} sold</span>
                    </div>
                    <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width: ${((qty / top[0].qty) * 100).toFixed(1)}%"></div></div>
                </div>
            </div>`).join('');

        return chartCard('Best sellers today', 'The items customers bought most.', rows
            ? `<div class="bar-list">${rows}</div>`
            : '<div class="empty-state">Your top items appear here after today\'s first sale.</div>');
    }

    function moneySplitChart(summary) {
        const { sales, cogs, expenseTotal, netIncome } = summary;
        const whole = Math.max(sales, cogs + expenseTotal);
        const share = (amount) => (whole > 0 ? (amount / whole) * 100 : 0);
        const ofSales = (amount) => (sales > 0 ? (amount / sales) * 100 : 0);
        const profit = Math.max(netIncome, 0);

        let sub = 'What is left after paying for stock and expenses.';
        if (netIncome < 0) sub = `Costs are ${peso(-netIncome)} more than sales so far today.`;
        else if (sales > 0) sub = `You keep about ${peso(ofSales(profit))} of every ${peso(100)} sold.`;

        const segment = (amount, className) => (amount > 0
            ? `<div class="split-part ${className}" style="width: ${share(amount).toFixed(2)}%"></div>`
            : '');

        return chartCard('Where today\'s sales go', sub, `
            <div class="split-bar" aria-hidden="true">
                ${segment(cogs, 'is-cost')}${segment(expenseTotal, 'is-amber')}${segment(profit, 'is-brand')}
            </div>
            <div class="legend">
                ${legendRow('Cost of items sold', cogs, ofSales(cogs), 'is-cost')}
                ${legendRow('Store expenses', expenseTotal, ofSales(expenseTotal), 'is-amber')}
                ${legendRow(netIncome < 0 ? 'Short by' : 'Left for you', Math.abs(netIncome), ofSales(Math.abs(netIncome)), netIncome < 0 ? 'is-red' : 'is-brand')}
            </div>`, '<a class="card-link" href="#/finance">Open Finance &rarr;</a>');
    }

    function renderHome() {
        const summary = getTodaySummary();
        const myItems = storeProducts();
        const lowCount = myItems.filter((product) => stockStatus(product) === 'low').length;
        const outCount = myItems.filter((product) => stockStatus(product) === 'out').length;
        const restock = myItems
            .filter((product) => stockStatus(product) !== 'ok')
            .sort((a, b) => a.stock - b.stock);
        const latest = summary.todaySales.slice().reverse().slice(0, 7);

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
                    <td class="nowrap muted">${formatRecent(transaction.at)}</td>
                    <td><div class="txn-items">${itemsText}</div></td>
                    <td>${paymentBadge(transaction.payment)}${transaction.customer ? `<div class="cell-sub">${escapeHtml(transaction.customer)}</div>` : ''}</td>
                    <td class="num num-strong">${peso(transactionTotal(transaction))}</td>
                </tr>`;
        }).join('');

        const alertRows = restock.map((product) => {
            const status = stockStatus(product);
            return `
                <div class="alert-item">
                    <div class="alert-info">
                        <div class="alert-name">${escapeHtml(product.name)}</div>
                        <div class="alert-meta">${escapeHtml(product.category)} &middot; reorder at ${product.reorder}</div>
                        <div class="stock-level" aria-hidden="true"><div class="${status === 'out' ? 'is-out' : ''}" style="width: ${Math.min((product.stock / product.reorder) * 100, 100).toFixed(1)}%"></div></div>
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

            <div class="grid-2 asymmetric stretch">
                ${hourChart(summary)}
                ${paymentChart(summary)}
            </div>

            <div class="grid-2 asymmetric stretch">
                ${bestSellersChart(summary)}
                ${moneySplitChart(summary)}
            </div>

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
                            <tbody>${recentRows || '<tr><td colspan="5"><div class="empty-state">No sales yet today.</div></td></tr>'}</tbody>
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
                    <div class="alert-list">${alertRows || '<div class="empty-state">Everything is above its reorder level.</div>'}</div>
                    <p class="card-footnote"><a class="card-link" href="#/inventory">Go to Inventory &rarr;</a></p>
                </section>
            </div>`;
    }

    function noProductsMessage(otherwise) {
        return storeProducts().length === 0
            ? '<div class="empty-state">No products in your store yet.<br><a class="card-link" href="#/products">Choose what you sell in Products &rarr;</a></div>'
            : `<div class="empty-state">${otherwise}</div>`;
    }

    const POS_NO_MATCH = 'No products in your store match your search.<br><a class="card-link" href="#/products">Add it from Products &rarr;</a>';
    const INVENTORY_NO_MATCH = 'No inventory items match those filters.';

    function getPosCatalogView() {
        const { query, cart } = state.pos;
        const q = query.trim().toLowerCase();
        const inCart = new Map(cart.map((item) => [item.productId, item.qty]));

        const visibleProducts = storeProducts().filter((product) => {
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
            return roundMoney(sum + (product ? product.price * item.qty : 0));
        }, 0);
    }

    function renderPOS() {
        const { query, cart, payment, tendered, utangName, utangAmount, lastSale } = state.pos;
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
                            : noProductsMessage(POS_NO_MATCH)}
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
                        : `<div class="empty-state">${lastSale
                            ? `<strong>Sale ${escapeHtml(lastSale.id)} recorded.</strong><br>${escapeHtml(lastSale.detail)}<br>Tap a product to start the next sale.`
                            : 'No items yet.<br>Tap a product to add it to this sale.'}</div>`}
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
                    <p class="pos-hint">Completing a sale updates your stock, finance, utang, and history.</p>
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
                : noProductsMessage(POS_NO_MATCH);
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

        const filtered = storeProducts().filter((product) => {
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
        if (count) count.textContent = `${filtered.length} of ${storeProducts().length} products shown`;
        const tbody = document.getElementById('inventory-rows');
        if (tbody) {
            tbody.innerHTML = rows || `<tr><td colspan="6">${noProductsMessage(INVENTORY_NO_MATCH)}</td></tr>`;
        }
    }

    function renderInventory() {
        const { query, status } = state.inventory;
        const { filtered, rows } = getInventoryView();

        const myItems = storeProducts();
        const categoryCount = new Set(myItems.map((product) => product.category)).size;

        const counts = {
            all: myItems.length,
            ok: myItems.filter((product) => stockStatus(product) === 'ok').length,
            low: myItems.filter((product) => stockStatus(product) === 'low').length,
            out: myItems.filter((product) => stockStatus(product) === 'out').length
        };
        counts.restock = counts.low + counts.out;

        const totalUnits = myItems.reduce((sum, product) => sum + product.stock, 0);
        const stockValue = myItems.reduce((sum, product) => sum + product.cost * product.stock, 0);

        const statusFilters = [
            ['all', 'All'],
            ['ok', 'In stock'],
            ['low', 'Low stock'],
            ['out', 'Out of stock']
        ];

        const statusChips = statusFilters.map(([key, label]) => `
            <button type="button" class="chip ${status === key ? 'active' : ''}" data-action="set-inventory-status" data-status="${key}" aria-pressed="${status === key}">${label} (${counts[key]})</button>
        `).join('');

        const todayMovements = stockMovements.filter((movement) => isToday(movement.at));
        const movementRows = todayMovements.slice().reverse().map((movement) => {
            const product = findProduct(movement.productId);
            const isIn = movement.type === 'in';
            return `
                <tr>
                    <td class="nowrap muted">${formatTime(movement.at)}</td>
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
                ${statCard('Products tracked', wholeNumber(myItems.length), `${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'}`)}
                ${statCard('Units on hand', wholeNumber(totalUnits), 'Across your products')}
                ${statCard('Stock value at cost', peso(stockValue), 'What your current stock is worth')}
                ${statCard('Needs restocking', String(counts.restock), `${counts.low} low, ${counts.out} out of stock`, counts.restock > 0 ? 'is-warn' : '')}
            </section>

            <div class="toolbar">
                <div class="toolbar-group">
                    <span class="muted">Shows the products you ticked in <a class="card-link" href="#/products">Products</a>. Stock updates with every sale and delivery.</span>
                </div>
                <div class="toolbar-group">
                    <button type="button" class="btn btn-sm" data-action="open-stock-dialog" data-type="in">+ Stock in</button>
                    <button type="button" class="btn btn-sm" data-action="open-stock-dialog" data-type="out">&minus; Stock out</button>
                </div>
            </div>

            <section class="card" aria-label="Stock levels">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Stock levels</h2>
                        <p class="card-sub" id="inventory-count">${filtered.length} of ${myItems.length} products shown</p>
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
                            ${rows || `<tr><td colspan="6">${noProductsMessage(INVENTORY_NO_MATCH)}</td></tr>`}
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="card" aria-label="Recent stock movements">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Recent stock movements</h2>
                        <p class="card-sub">Sales, deliveries, and pull-outs recorded today.</p>
                    </div>
                    <span class="badge badge-soft">${todayMovements.length} movements</span>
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
                        <tbody>${movementRows || '<tr><td colspan="5"><div class="empty-state">No stock movements yet today.</div></td></tr>'}</tbody>
                    </table>
                </div>
            </section>`;
    }

    const PRICE_LABELS = { cost: 'Cost', price: 'Selling price' };

    function priceButton(product, field) {
        const label = `${PRICE_LABELS[field]} of ${product.name}: ${peso(product[field])}. Edit`;
        return `<button type="button" class="price-edit" data-price-id="${product.id}" data-price-field="${field}" title="Double-click to edit" aria-label="${escapeHtml(label)}">${peso(product[field])}</button>`;
    }

    // Returns the typed amount, or null when it is not a usable price.
    function parsePrice(text, field) {
        const clean = text.replace(/[\s,\u20B1]/g, '');
        if (!/^(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
        const value = roundMoney(Number(clean));
        if (value > 999999 || (field === 'price' && value === 0)) return null;
        return value;
    }

    // Swaps the amount for a text box. Enter or clicking away saves, Esc cancels.
    function startPriceEdit(button) {
        const { priceId, priceField: field } = button.dataset;
        const product = findProduct(priceId);
        if (!product) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.inputMode = 'decimal';
        input.autocomplete = 'off';
        input.className = 'price-input';
        input.value = product[field].toFixed(2);
        input.setAttribute('aria-label', `${PRICE_LABELS[field]} of ${product.name}`);

        let open = true;
        const close = (refocus) => {
            open = false;
            const holder = document.createElement('div');
            holder.innerHTML = priceButton(product, field);
            const next = holder.firstElementChild;
            input.replaceWith(next);
            if (refocus) next.focus();
        };
        const finish = (byKey) => {
            // The page may have been redrawn while the box was open.
            if (!open || !input.isConnected) return;
            const value = parsePrice(input.value, field);
            if (value === null) {
                toast(field === 'price' ? 'Enter a selling price above 0.' : 'Enter a valid cost.');
                if (byKey) input.select();
                else close(false);
                return;
            }
            if (value === product[field]) {
                close(byKey);
                return;
            }
            const saved = savePrice(product, field, value);
            close(byKey);
            if (!saved) toast('Price changed, but this browser could not save it.');
            else if (product.price < product.cost) toast(`Saved, but ${product.name} now sells below its cost.`);
            else toast(`${PRICE_LABELS[field]} of ${product.name} is now ${peso(value)}.`);
        };

        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                finish(true);
            } else if (event.key === 'Escape') {
                event.preventDefault();
                close(true);
            }
        });
        input.addEventListener('blur', () => finish(false));

        button.replaceWith(input);
        input.focus();
        input.select();
    }

    function getProductsView() {
        const { query, category, show } = state.products;
        const q = query.trim().toLowerCase();

        const filtered = products.filter((product) => {
            const matchesCategory = category === 'All' || product.category === category;
            const matchesQuery = !q
                || product.name.toLowerCase().includes(q)
                || product.category.toLowerCase().includes(q)
                || product.barcode.toLowerCase().includes(q);
            const matchesShow = show === 'all' || isInStore(product) === (show === 'mine');
            return matchesCategory && matchesQuery && matchesShow;
        }).sort((a, b) => a.name.localeCompare(b.name));

        const rows = filtered.map((product) => `
            <tr>
                <td class="store-cell">
                    <label class="store-check" title="I sell this in my store">
                        <input type="checkbox" id="in-store-${product.id}" data-store-id="${product.id}" aria-label="I sell ${escapeHtml(product.name)} in my store" ${isInStore(product) ? 'checked' : ''}>
                    </label>
                </td>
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
                <td class="num price-cell">${priceButton(product, 'cost')}</td>
                <td class="num num-strong price-cell">${priceButton(product, 'price')}</td>
                <td>${demandBadge(product)}</td>
            </tr>`).join('');

        return { filtered, rows };
    }

    // One button for every product shown: adds them, or removes them when all are in.
    function bulkStoreButton(filtered) {
        const remove = filtered.length > 0 && filtered.every(isInStore);
        return `<button type="button" id="products-bulk" class="btn btn-sm" data-action="bulk-in-store" ${filtered.length === 0 ? 'disabled' : ''}>${remove ? 'Untick' : 'Tick'} ${filtered.length === 1 ? '' : 'all '}${filtered.length} shown</button>`;
    }

    const PRODUCTS_NO_MATCH = '<tr><td colspan="7"><div class="empty-state">No products match those filters.</div></td></tr>';

    function updateProductResults() {
        const { filtered, rows } = getProductsView();
        const count = document.getElementById('products-count');
        if (count) count.textContent = `${filtered.length} of ${products.length} products shown`;
        const bulk = document.getElementById('products-bulk');
        if (bulk) bulk.outerHTML = bulkStoreButton(filtered);
        const tbody = document.getElementById('products-rows');
        if (tbody) {
            tbody.innerHTML = rows || PRODUCTS_NO_MATCH;
        }
    }

    function renderProducts() {
        const { query, category, show } = state.products;
        const { filtered, rows } = getProductsView();

        const topSellerCount = products.filter((product) => product.demand === 'top').length;
        const favoriteCount = products.filter((product) => product.demand === 'favorite').length;

        const myCount = storeProducts().length;
        const showChips = [
            ['all', 'All', products.length],
            ['mine', 'In my store', myCount],
            ['other', 'Not in my store', products.length - myCount]
        ].map(([key, label, count]) => `
            <button type="button" class="chip ${show === key ? 'active' : ''}" data-action="set-products-show" data-show="${key}" aria-pressed="${show === key}">${label} (${count})</button>
        `).join('');

        const categoryOptions = ['All', ...CATEGORIES].map((name) => `
            <option value="${escapeHtml(name)}" ${category === name ? 'selected' : ''}>${name === 'All' ? 'All categories' : escapeHtml(name)}</option>
        `).join('');

        return `
            <section class="stats-grid" aria-label="Product summary">
                ${statCard('In my store', wholeNumber(myCount), 'Shown in Inventory and POS')}
                ${statCard('Total products', wholeNumber(products.length), `In ${CATEGORIES.length} categories`)}
                ${statCard('Top sellers', wholeNumber(topSellerCount), 'Fast-moving items customers ask for', topSellerCount > 0 ? 'is-warn' : '')}
                ${statCard('Customer favorites', wholeNumber(favoriteCount), 'Items customers keep coming back for')}
            </section>

            <section class="card" aria-label="Product catalog">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Product catalog</h2>
                        <p class="card-sub"><span id="products-count">${filtered.length} of ${products.length} products shown</span> &middot; tick what you sell, double-click a cost or selling price to edit it</p>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" data-action="open-product-dialog">+ Add product</button>
                </div>
                <div class="filters">
                    <div class="search-box">
                        ${searchIcon()}
                        <input id="products-search" type="search" placeholder="Search products or barcode..." aria-label="Search products" value="${escapeHtml(query)}" autocomplete="off">
                    </div>
                    <select id="products-category-select" class="select" aria-label="Filter by category">${categoryOptions}</select>
                    <div class="chips" role="group" aria-label="Filter by what my store sells">${showChips}</div>
                    ${bulkStoreButton(filtered)}
                </div>
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>In store</th>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Unit</th>
                                <th class="num">Cost</th>
                                <th class="num">Selling price</th>
                                <th>Customer demand</th>
                            </tr>
                        </thead>
                        <tbody id="products-rows">
                            ${rows || PRODUCTS_NO_MATCH}
                        </tbody>
                    </table>
                </div>
            </section>`;
    }

    function renderFinance() {
        const summary = getTodaySummary();
        const netClass = summary.netIncome > 0 ? 'is-positive' : summary.netIncome < 0 ? 'is-negative' : '';
        const view = ['data', 'costs', 'utang', 'pricing'].includes(state.finance.view) ? state.finance.view : 'data';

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

        const expenseRows = summary.todayExpenses.map((expense) => `
            <tr>
                <td class="cell-main">${escapeHtml(expense.description)}</td>
                <td class="muted">${escapeHtml(expense.category)}</td>
                <td class="num">${peso(expense.amount)}</td>
            </tr>`).join('');

        const utangRows = utangCustomers.map((customer) => `
            <tr>
                <td class="cell-main">${escapeHtml(customer.name)}</td>
                <td class="muted">${formatWhen(customer.at)}</td>
                <td class="num"><span class="utang-balance">${peso(customer.balance)}</span></td>
            </tr>`).join('');

        const expenseCount = summary.todayExpenses.length;
        const avgExpense = expenseCount > 0 ? summary.expenseTotal / expenseCount : 0;
        const avgUtang = utangCustomers.length > 0 ? summary.utangTotal / utangCustomers.length : 0;
        const expenseShare = summary.sales > 0 ? (summary.expenseTotal / summary.sales) * 100 : null;

        let content = '';

        if (view === 'pricing') {
            content = renderCalculator();
        } else if (view === 'costs') {
            content = `
                <section class="stats-grid" aria-label="Today's cost summary">
                    ${statCard('Operating expenses', peso(summary.expenseTotal), `${expenseCount} recorded today`)}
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
                    ${statCard('Operating expenses', peso(summary.expenseTotal), `${expenseCount} recorded today`)}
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
            { id: 'utang', label: 'Utang' },
            { id: 'pricing', label: 'Pricing' }
        ].map((tab) => `
            <button type="button" class="period-btn ${view === tab.id ? 'active' : ''}" data-action="set-finance-view" data-view="${tab.id}" aria-pressed="${view === tab.id}">${tab.label}</button>`).join('');

        return `
            <div class="finance-page">
                <div class="floating-switch" role="group" aria-label="Finance view">
                    ${viewTabs}
                </div>

                ${view === 'pricing' ? '' : `<div class="toolbar">
                    <div class="period-switch" role="group" aria-label="Report period">
                        <button type="button" class="period-btn active" aria-pressed="true">Today</button>
                        <button type="button" class="period-btn" data-action="draft" data-message="Draft layout: weekly reports are not built yet.">This week</button>
                        <button type="button" class="period-btn" data-action="draft" data-message="Draft layout: monthly reports are not built yet.">This month</button>
                    </div>
                </div>`}

                ${content}
            </div>`;
    }

    // ----------------------------------------------------------------------
    // Selling price calculator (Finance)
    // ----------------------------------------------------------------------

    const CALCULATOR_START = ['Rent', 'Electricity', 'Water', 'Transport', 'Load and internet'];
    let calculator = null;

    function loadCalculator() {
        let saved = null;
        try {
            saved = JSON.parse(window.localStorage.getItem(CALCULATOR_KEY));
        } catch {
            saved = null;
        }
        calculator = saved && Array.isArray(saved.expenses)
            ? saved
            : { expenses: CALCULATOR_START.map((name) => ({ name, amount: '' })), goods: '', profit: '' };
    }

    function saveCalculator() {
        try {
            window.localStorage.setItem(CALCULATOR_KEY, JSON.stringify(calculator));
        } catch {
            /* The numbers still work for this visit. */
        }
    }

    // Rounds up to coins people use: 50 centavos below 20 pesos, whole pesos above.
    function roundUpPrice(value) {
        const step = value < 20 ? 0.5 : 1;
        return Math.ceil(value / step - 1e-9) * step;
    }

    // Expenses and profit are shared across the stock bought in a month, as a
    // percentage added on top of every product's cost.
    function getPricePlan() {
        const read = (text) => (String(text).trim() === '' ? 0 : parsePrice(String(text), 'cost'));
        const amounts = calculator.expenses.map((expense) => read(expense.amount));
        const goods = read(calculator.goods);
        const profit = read(calculator.profit);
        if ([...amounts, goods, profit].includes(null)) return { problem: 'One of the amounts is not a number. Check what you typed.' };

        const expenseTotal = roundMoney(amounts.reduce((sum, amount) => sum + amount, 0));
        if (goods === 0) return { expenseTotal, problem: 'Enter how much stock you buy in a month to see the recommended prices.' };
        if (expenseTotal + profit === 0) return { expenseTotal, problem: 'Enter your expenses or the profit you want to see the recommended prices.' };

        const markup = (expenseTotal + profit) / goods;
        const lines = productsByName(storeProducts()).map((product) => {
            const recommended = roundUpPrice(product.cost * (1 + markup));
            return { product, recommended, low: product.price < recommended };
        }).sort((a, b) => Number(b.low) - Number(a.low));
        return { expenseTotal, profit, goods, markup, lines };
    }

    function calculatorResults() {
        const plan = getPricePlan();
        const totalLine = plan.expenseTotal === undefined
            ? ''
            : `<div class="summary-row total"><span>Total expenses a month</span><span class="summary-value">${peso(plan.expenseTotal)}</span></div>`;
        if (plan.problem) return { summary: `${totalLine}<p class="calc-note">${plan.problem}</p>`, table: '' };

        const { expenseTotal, profit, goods, markup, lines } = plan;
        const lowCount = lines.filter((line) => line.low).length;
        const warning = markup > 1
            ? '<p class="calc-note is-warn">This more than doubles your cost, so customers may buy somewhere else. Try a lower profit, or check the stock amount.</p>'
            : '';
        const summary = `
            ${totalLine}
            <div class="calc-answer">
                <span class="calc-answer-label">Add to your cost</span>
                <span class="calc-answer-value">${percent(markup * 100)}</span>
                <span class="calc-answer-sub">Something that costs ${peso(10)} should sell for at least ${peso(roundUpPrice(10 * (1 + markup)))}.</span>
            </div>
            <p class="calc-note">(${peso(expenseTotal)} expenses + ${peso(profit)} profit) &divide; ${peso(goods)} stock. This assumes you sell all of that stock.</p>
            ${warning}`;

        const rows = lines.map(({ product, recommended, low }) => `
            <tr>
                <td>
                    <div class="product-cell">
                        <img class="product-thumb product-thumb-sm" src="${product.image}" alt="" width="32" height="32" loading="lazy">
                        <span class="cell-main">${escapeHtml(product.name)}</span>
                    </div>
                </td>
                <td class="num">${peso(product.cost)}</td>
                <td class="num">${peso(product.price)}</td>
                <td class="num num-strong">${peso(recommended)}</td>
                <td class="num">${low
                    ? `<button type="button" class="btn btn-sm" data-action="use-price" data-id="${product.id}" aria-label="Sell ${escapeHtml(product.name)} for ${peso(recommended)}">Use ${peso(recommended)}</button>`
                    : '<span class="badge badge-ok">Price is enough</span>'}</td>
            </tr>`).join('');

        const table = `
            <section class="card" aria-label="Recommended selling prices">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Recommended selling prices</h2>
                        <p class="card-sub">${lowCount === 0
                            ? 'Your current prices already cover your expenses and profit.'
                            : `${lowCount} of ${lines.length} products sell below the recommended price.`} Prices only change when you press Use.</p>
                    </div>
                </div>
                ${lines.length === 0 ? noProductsMessage('') : `
                <div class="table-wrap">
                    <table class="data">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th class="num">Cost</th>
                                <th class="num">Your price</th>
                                <th class="num">Recommended</th>
                                <th class="num"></th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>`}
            </section>`;
        return { summary, table };
    }

    function updateCalculatorResults() {
        const { summary, table } = calculatorResults();
        const summaryEl = document.getElementById('calc-summary');
        const tableEl = document.getElementById('calc-table');
        if (summaryEl) summaryEl.innerHTML = summary;
        if (tableEl) tableEl.innerHTML = table;
    }

    function renderCalculator() {
        const { summary, table } = calculatorResults();
        const money = (id, field, value, label) => `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" ${field} value="${escapeHtml(value)}" aria-label="${escapeHtml(label)}">`;
        const expenseRows = calculator.expenses.map((expense, index) => `
            <div class="calc-row">
                <input id="calc-name-${index}" type="text" maxlength="40" autocomplete="off" placeholder="Expense name" data-calc-name="${index}" value="${escapeHtml(expense.name)}" aria-label="Expense name">
                ${money(`calc-amount-${index}`, `data-calc-amount="${index}"`, expense.amount, `${expense.name || 'Expense'} amount a month`)}
                <button type="button" class="btn btn-icon btn-ghost" data-action="calc-remove" data-index="${index}" aria-label="Remove ${escapeHtml(expense.name || 'expense')}">&times;</button>
            </div>`).join('');

        return `
            <div class="grid-2">
                <section class="card" aria-label="Monthly expenses">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Your monthly expenses</h2>
                            <p class="card-sub">What it costs to run the store, in pesos. Leave out the items you sell.</p>
                        </div>
                    </div>
                    <div class="calc-rows">${expenseRows}</div>
                    <button type="button" class="btn btn-sm" data-action="calc-add">+ Add expense</button>
                </section>

                <section class="card" aria-label="Recommended markup">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">How much to sell for</h2>
                            <p class="card-sub">Finds a price that covers your expenses and the profit you want.</p>
                        </div>
                    </div>
                    <div class="form-grid calc-goals">
                        <label class="field">
                            <span>Stock you buy in a month (&#8369;)</span>
                            ${money('calc-goods', 'data-calc-field="goods"', calculator.goods, 'Stock you buy in a month')}
                        </label>
                        <label class="field">
                            <span>Profit you want in a month (&#8369;)</span>
                            ${money('calc-profit', 'data-calc-field="profit"', calculator.profit, 'Profit you want in a month')}
                        </label>
                    </div>
                    <div id="calc-summary" aria-live="polite">${summary}</div>
                </section>
            </div>
            <div id="calc-table">${table}</div>`;
    }

    // ----------------------------------------------------------------------
    // AI page: receipt prices and chat. No AI model is connected yet, so the
    // receipt is typed in by hand and the chat only shows a notice. To connect
    // one later, fill state.ai.rows from the photo and replace askMari().
    // ----------------------------------------------------------------------

    const STORE_SUGGESTIONS = ['Puregold', 'SM Supermarket', 'Savemore', 'Robinsons Supermarket', 'Palengke', 'Wholesaler'];
    const CHAT_IDEAS = ['What should I restock today?', 'Which supermarket is cheapest?', 'Which items earn me the most?'];

    // Every price saved from a receipt, oldest first: { productId, store, price, at }
    // Signed in, these come from the account's database records. Without an
    // account they stay in this browser. The two are never mixed by themselves.
    let marketPrices = [];
    let marketStatus = 'ready'; // 'loading' and 'error' are only used when signed in

    function readBrowserPrices() {
        try {
            const saved = JSON.parse(window.localStorage.getItem(MARKET_PRICES_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    }

    function loadMarketPrices() {
        if (!state.account.user) marketPrices = readBrowserPrices();
    }

    async function marketRequest(method, body) {
        let response;
        try {
            response = await fetch('/api/market-prices', {
                method,
                credentials: 'same-origin',
                headers: body ? { 'Content-Type': 'application/json' } : {},
                body: body ? JSON.stringify(body) : undefined
            });
        } catch {
            throw new Error('Could not reach the server. Check your connection and try again.');
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not reach your saved prices. Try again.');
        return data;
    }

    // The server takes up to 40 prices at a time.
    async function sendMarketPrices(entries) {
        for (let start = 0; start < entries.length; start += 40) {
            await marketRequest('POST', { prices: entries.slice(start, start + 40) });
        }
    }

    async function loadAccountPrices() {
        const userId = state.account.user.id;
        marketPrices = [];
        marketStatus = 'loading';
        refreshMarketCard();
        try {
            const { prices } = await marketRequest('GET');
            if (state.account.user?.id !== userId) return;
            marketPrices = prices;
            marketStatus = 'ready';
        } catch {
            if (state.account.user?.id !== userId) return;
            marketStatus = 'error';
        }
        refreshMarketCard();
    }

    // Updates only the prices, so a receipt being typed is not interrupted.
    function refreshMarketCard() {
        const card = document.getElementById('market-card');
        if (!card) return;
        card.outerHTML = marketPricesCard();
        document.getElementById('receipt-stores').innerHTML = marketStoreOptions();
    }

    function saveMarketPrices() {
        try {
            window.localStorage.setItem(MARKET_PRICES_KEY, JSON.stringify(marketPrices));
            return true;
        } catch {
            return false;
        }
    }

    function marketStores() {
        return [...new Set([...marketPrices.map((entry) => entry.store), ...STORE_SUGGESTIONS])];
    }

    function marketStoreOptions() {
        return marketStores().map((name) => `<option value="${escapeHtml(name)}"></option>`).join('');
    }

    function newReceiptRow() {
        state.ai.nextRow += 1;
        return { id: state.ai.nextRow, name: '', qty: '1', total: '' };
    }

    function findReceiptRow(id) {
        return state.ai.rows.find((row) => String(row.id) === id);
    }

    // Works out one receipt line. Returns { product, cost } when ready, or { problem }.
    function readReceiptRow(row) {
        const name = row.name.trim().toLowerCase();
        if (!name) return { problem: 'Choose the product.', field: 'name', empty: true };
        const product = products.find((item) => item.name.toLowerCase() === name);
        if (!product) return { problem: 'Not in Products. Pick a name from the list.', field: 'name' };
        const qty = parsePrice(row.qty, 'cost');
        if (!qty) return { product, problem: 'Enter how many you got.', field: 'qty' };
        if (!row.total.trim()) return { product, problem: `Cost now: ${peso(product.cost)}`, field: 'total', empty: true };
        const total = parsePrice(row.total, 'cost');
        const cost = total ? roundMoney(total / qty) : 0;
        if (!cost) return { product, problem: 'Enter the amount you paid.', field: 'total' };
        return { product, cost };
    }

    function receiptRowResult(row) {
        const { product, cost, problem, empty } = readReceiptRow(row);
        if (problem) return `<span class="${empty ? 'muted' : 'text-low'}">${escapeHtml(problem)}</span>`;
        const change = cost === product.cost
            ? '<span class="muted">Same as now</span>'
            : `<span class="muted">was ${peso(product.cost)}</span>`;
        const warning = cost >= product.price
            ? `<span class="text-low">You sell it for ${peso(product.price)}</span>`
            : '';
        return `<span class="num-strong">${peso(cost)} each</span>${change}${warning}`;
    }

    function latestMarketPrices() {
        const latest = new Map();
        marketPrices.forEach((entry) => latest.set(`${entry.productId}|${entry.store}`, entry));
        const byProduct = new Map();
        latest.forEach((entry) => {
            const product = findProduct(entry.productId);
            if (!product) return;
            byProduct.set(product, [...(byProduct.get(product) || []), entry]);
        });
        return [...byProduct]
            .map(([product, entries]) => ({ product, entries: entries.sort((a, b) => a.price - b.price) }))
            .sort((a, b) => a.product.name.localeCompare(b.product.name));
    }

    function marketPricesCard() {
        const rows = latestMarketPrices().map(({ product, entries }) => `
            <tr>
                <td>
                    <div class="product-cell">
                        <img class="product-thumb product-thumb-sm" src="${product.image}" alt="" width="32" height="32" loading="lazy">
                        <span class="cell-main">${escapeHtml(product.name)}</span>
                    </div>
                </td>
                <td>
                    <div class="market-prices">
                        ${entries.map((entry) => `
                            <span class="market-price ${entries.length > 1 && entry.price === entries[0].price ? 'is-best' : ''}">
                                <span>${escapeHtml(entry.store)}</span>
                                <strong>${peso(entry.price)}</strong>
                                <span class="market-date">${entries.length > 1 && entry.price === entries[0].price ? 'Cheapest &middot; ' : ''}${new Date(entry.at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                <button type="button" class="market-remove" data-action="market-remove" data-id="${product.id}" data-store="${escapeHtml(entry.store)}" aria-label="Remove the ${escapeHtml(entry.store)} price of ${escapeHtml(product.name)}">&times;</button>
                            </span>`).join('')}
                    </div>
                </td>
            </tr>`).join('');

        const signedIn = Boolean(state.account.user);
        const waiting = signedIn ? readBrowserPrices().length : 0;
        let note = '';
        if (signedIn) note = 'Saved to your account. Only you can see them.';
        else if (!state.account.authLoading) note = 'Saved in this browser only. <a class="card-link" href="login.html">Log in</a> to save them to your account.';
        const empty = {
            loading: 'Loading your prices...',
            error: 'Could not load your saved prices.<br><button type="button" class="link-btn" data-action="market-retry">Try again</button>',
            ready: 'No supermarket prices yet.<br>Save a receipt above and its prices will show here.'
        }[marketStatus];

        return `
            <section class="card" id="market-card" aria-label="Supermarket prices">
                <div class="card-head">
                    <div>
                        <h2 class="card-title">Supermarket prices</h2>
                        <p class="card-sub">The latest price per piece from each place you bought from, cheapest first. ${note}</p>
                    </div>
                    ${waiting ? '<button type="button" class="btn btn-sm" data-action="market-move">Add prices from this browser</button>' : ''}
                </div>
                ${rows
                    ? `<div class="table-wrap"><table class="data market-table"><thead><tr><th>Product</th><th>Prices</th></tr></thead><tbody>${rows}</tbody></table></div>`
                    : `<div class="empty-state">${empty}</div>`}
            </section>`;
    }

    function renderAI() {
        const { store, photoUrl, rows, messages, draft } = state.ai;

        const photo = photoUrl
            ? `
                <div class="receipt-photo">
                    <img src="${photoUrl}" alt="Your receipt">
                    <div class="receipt-photo-side">
                        <p class="calc-note">Automatic reading is not connected yet. For now, type the items you see on the receipt.</p>
                        <div class="receipt-photo-actions">
                            <a class="btn btn-sm" href="${photoUrl}" target="_blank" rel="noopener">Open full size</a>
                            <label class="btn btn-sm" for="receipt-file">Change photo</label>
                            <button type="button" class="link-btn" data-action="receipt-remove-photo">Remove</button>
                        </div>
                    </div>
                </div>`
            : `
                <label class="receipt-drop" for="receipt-file">
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5v17l2.3-1.5 2.4 1.5 2.3-1.5 2.3 1.5 2.4-1.5 2.3 1.5v-17l-2.3 1.5-2.4-1.5L12 5 9.7 3.5 7.3 5Z"/><path d="M8.5 9.5h7M8.5 13.5h7"/></svg>
                    <strong>Add a receipt photo</strong>
                    <span>Take a picture or choose one. You can also skip this and type the items below.</span>
                </label>`;

        const itemRows = rows.map((row) => `
            <div class="receipt-row">
                <label class="field receipt-name"><span>Product</span>
                    <input id="receipt-name-${row.id}" type="text" list="receipt-products" autocomplete="off" placeholder="Type or pick a product" data-receipt-row="${row.id}" data-receipt-field="name" value="${escapeHtml(row.name)}"></label>
                <label class="field"><span>Pieces</span>
                    <input id="receipt-qty-${row.id}" type="text" inputmode="decimal" autocomplete="off" data-receipt-row="${row.id}" data-receipt-field="qty" value="${escapeHtml(row.qty)}"></label>
                <label class="field"><span>Total paid (&#8369;)</span>
                    <input id="receipt-total-${row.id}" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" data-receipt-row="${row.id}" data-receipt-field="total" value="${escapeHtml(row.total)}"></label>
                <div class="receipt-result" id="receipt-result-${row.id}">${receiptRowResult(row)}</div>
                <button type="button" class="btn btn-icon btn-ghost receipt-remove" data-action="receipt-remove-row" data-id="${row.id}" aria-label="Remove this item">&times;</button>
            </div>`).join('');

        const chat = messages.map((message) => `
            <div class="chat-message ${message.from === 'you' ? 'is-you' : ''}">${escapeHtml(message.text)}</div>`).join('');

        return `
            <div class="grid-2 asymmetric">
                <section class="card" aria-label="Update costs from a receipt">
                    <div class="card-head">
                        <div>
                            <h2 class="card-title">Update costs from a receipt</h2>
                            <p class="card-sub">Changes the cost in Products and remembers the price of each supermarket.</p>
                        </div>
                    </div>
                    <div class="receipt-form">
                        ${photo}
                        <input id="receipt-file" class="visually-hidden" type="file" accept="image/*" aria-label="Receipt photo">
                        <label class="field receipt-store"><span>Where did you buy?</span>
                            <input id="receipt-store" type="text" list="receipt-stores" maxlength="40" autocomplete="off" placeholder="e.g. Puregold" value="${escapeHtml(store)}"></label>
                        <div class="receipt-rows">${itemRows}</div>
                        <p class="calc-note">Bought a box or a pack? Count the pieces you will sell, so the cost is per piece.</p>
                        <div class="receipt-actions">
                            <button type="button" class="btn btn-sm" data-action="receipt-add-row">+ Add item</button>
                            <button type="button" class="btn btn-primary" data-action="receipt-save" ${state.ai.saving ? 'disabled' : ''}>Update costs</button>
                        </div>
                        ${state.ai.saved ? '<p class="calc-note" role="status">Costs updated. <a class="card-link" href="#/finance" data-action="set-finance-view" data-view="pricing">Check your selling prices &rarr;</a></p>' : ''}
                    </div>
                    <datalist id="receipt-stores">${marketStoreOptions()}</datalist>
                    <datalist id="receipt-products">${productsByName(products).map((product) => `<option value="${escapeHtml(product.name)}"></option>`).join('')}</datalist>
                </section>

                <section class="card chat" aria-label="Ask Mari">
                    <div class="chat-head">
                        <img src="images/mari-badge.svg" alt="" width="40" height="40">
                        <div>
                            <h2 class="card-title">Ask Mari</h2>
                            <p class="card-sub">Your store helper</p>
                        </div>
                        <span class="badge badge-soft">Not connected yet</span>
                    </div>
                    <div class="chat-list" id="chat-list" aria-live="polite">
                        <div class="chat-message">Hi! I&rsquo;m Mari. Soon you can ask me about your stock, prices, and sales.</div>
                        ${chat}
                    </div>
                    ${messages.length === 0 ? `<div class="chips">${CHAT_IDEAS.map((idea) => `<button type="button" class="chip" data-action="chat-idea">${idea}</button>`).join('')}</div>` : ''}
                    <form class="chat-form" id="chat-form">
                        <input id="chat-input" type="text" maxlength="500" autocomplete="off" placeholder="Ask about your store..." aria-label="Message Mari" value="${escapeHtml(draft)}">
                        <button type="submit" class="btn btn-primary">Send</button>
                    </form>
                </section>
            </div>
            ${marketPricesCard()}`;
    }

    // How much to buy next: enough to reach twice the reorder level,
    // and never less than one full reorder batch.
    function suggestedRestockQty(product) {
        return Math.max(product.reorder * 2 - product.stock, product.reorder);
    }

    function groceryItemCell(entry) {
        const name = `<span class="cell-main">${escapeHtml(entry.item)}</span>`;
        if (!entry.photoId) return name;
        return `<div class="product-cell"><button type="button" class="photo-thumb" data-action="view-photo" data-id="${escapeHtml(entry.photoId)}" aria-label="View photo of ${escapeHtml(entry.item)}"><img data-photo-id="${escapeHtml(entry.photoId)}" alt=""></button>${name}</div>`;
    }

    function renderGroceries() {
        const summary = getTodaySummary();
        const paidIn = (summary.byPayment.Cash || 0) + (summary.byPayment.GCash || 0);
        const utangToday = summary.byPayment.Utang || 0;
        const grossProfit = summary.sales - summary.cogs;
        const groceryFund = paidIn - summary.expenseTotal;

        const lowItems = storeProducts()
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

        const todayRuns = groceryHistory.filter((entry) => isToday(entry.at));
        const todayRunSpend = todayRuns.reduce((sum, entry) => sum + entry.cost, 0);
        const runRows = todayRuns.map((entry) => `
            <tr>
                <td class="nowrap muted">${formatWhen(entry.at)}</td>
                <td>${groceryItemCell(entry)}</td>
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
                <td class="nowrap muted">${formatRecent(transaction.at)}</td>
                <td>${transaction.customer ? escapeHtml(transaction.customer) : '<span class="muted">Walk-in</span>'}</td>
                <td><div class="txn-items">${itemSummary(transaction)}</div></td>
                <td>${paymentBadge(transaction.payment)}</td>
                <td class="num num-strong">${peso(transactionTotal(transaction))}</td>
            </tr>`).join('');

        const groceryRows = groceryHistory.map((entry) => `
            <tr>
                <td class="nowrap muted">${formatWhen(entry.at)}</td>
                <td>${groceryItemCell(entry)}</td>
                <td class="nowrap">${escapeHtml(entry.qty)}</td>
                <td class="nowrap muted">${escapeHtml(entry.source)}</td>
                <td class="num num-strong">${peso(entry.cost)}</td>
            </tr>`).join('');

        const paymentRows = transactions.slice().reverse().map((transaction) => {
            const isPaid = transaction.utang <= 0;
            const isPartlyPaid = !isPaid && transaction.utang < transactionTotal(transaction);
            return `
                <tr>
                    <td class="nowrap muted">${formatRecent(transaction.at)}</td>
                    <td>${transaction.customer ? escapeHtml(transaction.customer) : '<span class="muted">Walk-in</span>'}</td>
                    <td>${paymentBadge(transaction.payment)}</td>
                    <td><span class="badge ${isPaid ? 'badge-ok' : 'badge-low'}">${isPaid ? 'Paid' : isPartlyPaid ? 'Partly paid' : 'Unpaid'}</span>${isPartlyPaid ? `<div class="cell-sub">${peso(transaction.utang)} on utang</div>` : ''}</td>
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

    const SOCIAL_NAMES = { google: 'Google', microsoft: 'Microsoft', github: 'GitHub' };

    function renderConnectedAccounts() {
        const { available, connected } = state.account.social;
        if (!available.length) return '';
        return `
                <div class="connected-accounts">
                    <p class="connected-accounts-note">Connect an account to log in without typing your password.</p>
                    ${available.map((name) => `
                        <div class="connected-account">
                            <span>${SOCIAL_NAMES[name]}</span>
                            ${connected.includes(name)
                                ? '<span class="badge badge-ok">Connected</span>'
                                : `<a class="btn btn-sm" href="/api/auth/social/${name}/start?connect=1" aria-label="Connect ${SOCIAL_NAMES[name]}">Connect</a>`}
                        </div>`).join('')}
                </div>`;
    }

    // Shows the result after coming back from Google, Microsoft, or GitHub.
    function showSocialResult() {
        const params = new URLSearchParams(window.location.search);
        if (!params.has('social')) return;
        const name = SOCIAL_NAMES[params.get('provider')] || 'That account';
        const messages = {
            connected: `${name} is connected.`,
            taken: `${name} could not be connected. It is already in use.`,
            cancelled: 'Nothing was connected.',
            signin: 'Log in first, then connect your account.'
        };
        toast(messages[params.get('social')] || `Could not connect ${name}. Please try again.`);
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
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
                ${renderConnectedAccounts()}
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
        home: { title: 'Overview' },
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
        showGroceryPhotos();
        groceryFab.hidden = route !== 'groceries';
        if (route !== 'groceries') setGroceryFab(false);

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
            if (state.account.user) {
                loadAccountPrices();
                const social = await fetch('/api/auth/social', { credentials: 'same-origin' });
                if (social.ok) state.account.social = await social.json();
            }
        } catch (error) {
            state.account.user = null;
            marketStatus = 'ready';
            loadMarketPrices();
        } finally {
            state.account.authLoading = false;
            syncSidebarAccountLink();
            if (state.route === 'account') render();
            refreshMarketCard();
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
    // Inventory: stock in and stock out
    // ----------------------------------------------------------------------

    const stockDialog = document.getElementById('stock-dialog');
    const stockForm = document.getElementById('stock-form');
    const stockPreview = document.getElementById('stock-preview');
    const STOCK_REASONS = {
        in: ['Supplier delivery', 'Bought for the store', 'Repacked from big pack', 'Returned by customer', 'Count correction'],
        out: ['Expired', 'Damaged', 'Used at home or in the store', 'Returned to supplier', 'Count correction']
    };
    let stockType = 'in';

    function productsByName(list) {
        return list.slice().sort((a, b) => a.name.localeCompare(b.name));
    }

    function optionList(entries) {
        return entries.map(([value, label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`).join('');
    }

    function openStockDialog(type) {
        stockType = type === 'out' ? 'out' : 'in';
        const isIn = stockType === 'in';
        stockForm.reset();
        document.getElementById('stock-dialog-title').textContent = isIn ? 'Stock in' : 'Stock out';
        document.getElementById('stock-dialog-sub').textContent = isIn
            ? 'Add items that arrived at the store.'
            : 'Remove items that left without a sale. POS sales are already counted.';
        document.getElementById('stock-submit').textContent = isIn ? 'Add stock' : 'Remove stock';
        stockForm.elements.productId.innerHTML = `<option value="">Choose a product</option>${optionList(productsByName(storeProducts()).map((product) => [
            product.id,
            `${product.name} (${product.stock} left)`
        ]))}`;
        stockForm.elements.note.innerHTML = optionList(STOCK_REASONS[stockType].map((reason) => [reason, reason]));
        updateStockPreview();
        stockDialog.showModal();
        stockForm.elements.productId.focus();
    }

    // Checks the form. Returns { product, qty } when ready, or { problem }.
    function readStockForm() {
        const product = findProduct(stockForm.elements.productId.value);
        const text = stockForm.elements.qty.value.replace(/[\s,]/g, '');
        if (!product) return { problem: 'Choose a product first.', empty: true };
        if (!text) return { product, problem: `${product.stock} ${unitLabel(product.unit, product.stock)} on hand now.`, empty: true };
        const qty = Number(text);
        if (!/^\d+$/.test(text) || qty < 1 || qty > 99999) return { product, problem: 'Enter a whole number from 1 to 99,999.' };
        if (stockType === 'out' && qty > product.stock) {
            return { product, problem: `Only ${product.stock} ${unitLabel(product.unit, product.stock)} on hand, so you cannot remove ${qty}.` };
        }
        return { product, qty };
    }

    function updateStockPreview() {
        const { product, qty, problem, empty } = readStockForm();
        const after = qty ? product.stock + (stockType === 'in' ? qty : -qty) : 0;
        stockPreview.textContent = problem || `On hand: ${product.stock} \u2192 ${after} ${unitLabel(product.unit, after)}`;
        stockPreview.classList.toggle('is-warn', Boolean(problem) && !empty);
    }

    function submitStock() {
        // Another tab may have sold something since this page was opened.
        loadRecords();
        const { product, qty, problem } = readStockForm();
        if (problem) {
            stockPreview.textContent = product && !stockForm.elements.qty.value.trim() ? 'Enter how many.' : problem;
            stockPreview.classList.add('is-warn');
            (product ? stockForm.elements.qty : stockForm.elements.productId).focus();
            return;
        }
        const isIn = stockType === 'in';
        product.stock += isIn ? qty : -qty;
        stockMovements.push({ at: new Date().toISOString(), productId: product.id, type: stockType, qty, note: stockForm.elements.note.value });
        const saved = saveRecords();
        stockDialog.close();
        render();
        toast(saved
            ? `${isIn ? 'Added' : 'Removed'} ${qty} ${unitLabel(product.unit, qty)} of ${product.name}. ${product.stock} on hand.`
            : 'Stock changed, but this browser could not save it.');
    }

    stockForm.addEventListener('submit', (event) => {
        event.preventDefault();
        submitStock();
    });
    stockForm.addEventListener('input', updateStockPreview);

    // ----------------------------------------------------------------------
    // Grocery photos: kept in IndexedDB, because localStorage is too small
    // ----------------------------------------------------------------------

    const photoUrls = new Map();

    function photoStore(mode, run) {
        return new Promise((resolve, reject) => {
            const opening = window.indexedDB.open('sarimi-photos', 1);
            opening.onupgradeneeded = () => opening.result.createObjectStore('photos');
            opening.onerror = () => reject(opening.error);
            opening.onsuccess = () => {
                const db = opening.result;
                const transaction = db.transaction('photos', mode);
                const request = run(transaction.objectStore('photos'));
                transaction.oncomplete = () => { db.close(); resolve(request.result); };
                transaction.onabort = () => { db.close(); reject(transaction.error); };
            };
        });
    }

    async function getPhotoUrl(id) {
        if (!photoUrls.has(id)) {
            const blob = await photoStore('readonly', (store) => store.get(id));
            if (!blob) return '';
            if (!photoUrls.has(id)) photoUrls.set(id, URL.createObjectURL(blob));
        }
        return photoUrls.get(id);
    }

    function showGroceryPhotos() {
        view.querySelectorAll('[data-photo-id]').forEach(async (img) => {
            const url = await getPhotoUrl(img.dataset.photoId).catch(() => '');
            if (url) img.src = url;
            else img.closest('.photo-thumb')?.remove();
        });
    }

    async function viewPhoto(id) {
        const url = await getPhotoUrl(id).catch(() => '');
        if (!url) {
            toast('That photo could not be opened.');
            return;
        }
        document.getElementById('photo-full').src = url;
        document.getElementById('photo-dialog').showModal();
    }

    // Shrinks a camera frame or picture so it stays light but readable.
    function shrinkImage(source, width, height) {
        const scale = Math.min(1, 1400 / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/jpeg', 0.8);
        });
    }

    // ----------------------------------------------------------------------
    // Groceries: the add button and its form
    // ----------------------------------------------------------------------

    const groceryFab = document.getElementById('grocery-fab');
    const groceryFabButton = document.getElementById('grocery-fab-button');
    const groceryDialog = document.getElementById('grocery-dialog');
    const groceryForm = document.getElementById('grocery-form');
    const groceryVideo = document.getElementById('grocery-video');
    const groceryPreview = document.getElementById('grocery-preview');
    const groceryNote = document.getElementById('grocery-photo-note');
    const groceryError = document.getElementById('grocery-error');
    const groceryFile = document.getElementById('grocery-file');

    let groceryPhoto = null;
    let cameraStream = null;
    let cameraRequest = 0;

    function setGroceryFab(open) {
        groceryFab.classList.toggle('is-open', open);
        groceryFabButton.setAttribute('aria-expanded', String(open));
        groceryFabButton.setAttribute('aria-label', open ? 'Close the add menu' : 'Add a grocery');
    }

    function stopCamera() {
        cameraRequest += 1;
        if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
        cameraStream = null;
        groceryVideo.srcObject = null;
    }

    // Shows one of: 'none', 'camera', 'photo', or 'note' (with a message).
    function showPhotoState(mode, note = '') {
        document.getElementById('grocery-photo-box').hidden = mode === 'none';
        groceryVideo.hidden = mode !== 'camera';
        groceryPreview.hidden = mode !== 'photo';
        groceryNote.hidden = mode !== 'note';
        groceryNote.textContent = note;
        document.getElementById('grocery-snap').hidden = mode !== 'camera';
        document.getElementById('grocery-retake').hidden = mode === 'camera';
        document.getElementById('grocery-remove-photo').hidden = mode !== 'photo';
    }

    function setGroceryPhoto(blob) {
        if (groceryPreview.src) URL.revokeObjectURL(groceryPreview.src);
        groceryPhoto = blob;
        if (blob) groceryPreview.src = URL.createObjectURL(blob);
        else groceryPreview.removeAttribute('src');
    }

    function openGroceryDialog(mode) {
        groceryForm.reset();
        groceryError.textContent = '';
        setGroceryPhoto(null);
        document.getElementById('grocery-products').innerHTML = productsByName(products)
            .map((product) => `<option value="${escapeHtml(product.name)}"></option>`).join('');
        document.getElementById('grocery-dialog-sub').textContent = mode === 'type'
            ? 'Record something you bought for the store.'
            : 'The photo is kept with this grocery. Type the details below.';
        syncGroceryProduct();
        showPhotoState('none');
        groceryDialog.showModal();
        // With a photo, stay off the text box so a phone keyboard does not cover the camera.
        if (mode === 'type') document.getElementById('grocery-item').focus();
    }

    async function startCamera() {
        stopCamera();
        const request = cameraRequest;
        setGroceryPhoto(null);
        showPhotoState('note', 'Opening the camera...');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1600 } },
                audio: false
            });
            if (request !== cameraRequest || !groceryDialog.open) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }
            cameraStream = stream;
            groceryVideo.srcObject = stream;
            showPhotoState('camera');
        } catch (error) {
            if (request !== cameraRequest) return;
            showPhotoState('note', error && error.name === 'NotAllowedError'
                ? 'The camera is blocked. Allow it in your browser, or choose a picture instead.'
                : 'No camera could be opened here. Choose a picture instead.');
        }
    }

    async function snapPhoto() {
        const { videoWidth, videoHeight } = groceryVideo;
        if (!videoWidth) return;
        try {
            const blob = await shrinkImage(groceryVideo, videoWidth, videoHeight);
            stopCamera();
            setGroceryPhoto(blob);
            showPhotoState('photo');
        } catch {
            stopCamera();
            showPhotoState('note', 'That photo did not work. Try again, or choose a picture.');
        }
    }

    async function useGroceryFile(file) {
        if (!file) return;
        if (!groceryDialog.open) openGroceryDialog('picture');
        stopCamera();
        const request = cameraRequest;
        setGroceryPhoto(null);
        showPhotoState('note', 'Opening the picture...');
        try {
            const image = await createImageBitmap(file);
            const blob = await shrinkImage(image, image.width, image.height);
            image.close();
            if (request !== cameraRequest) return;
            setGroceryPhoto(blob);
            showPhotoState('photo');
        } catch {
            if (request !== cameraRequest) return;
            showPhotoState('note', 'That file could not be opened as a picture. Try a JPG or PNG.');
        }
    }

    function groceryProduct() {
        const name = groceryForm.elements.itemName.value.trim().toLowerCase();
        return products.find((product) => product.name.toLowerCase() === name);
    }

    // When the name matches a product, use its unit and offer to add stock.
    function syncGroceryProduct() {
        const product = groceryProduct();
        const unit = groceryForm.elements.unit;
        document.getElementById('grocery-stock-row').hidden = !product;
        if (product) unit.value = product.unit;
        unit.disabled = Boolean(product);
    }

    async function submitGrocery() {
        const fields = groceryForm.elements;
        const fail = (message, field) => {
            groceryError.textContent = message;
            field.focus();
        };

        const item = fields.itemName.value.trim();
        const qty = Number(fields.qty.value.replace(/[\s,]/g, '') || NaN);
        const cost = parsePrice(fields.cost.value, 'cost');
        const product = groceryProduct();
        const addStock = Boolean(product) && fields.addStock.checked;
        const unit = product ? product.unit : fields.unit.value;
        const source = fields.source.value;

        if (!item) return fail('Type what you bought.', fields.itemName);
        if (!(qty > 0 && qty <= 99999)) return fail('Enter how many you bought.', fields.qty);
        if (addStock && !Number.isInteger(qty)) return fail('Use a whole number so it can be added to Inventory.', fields.qty);
        if (cost === null) return fail('Enter the total cost.', fields.cost);

        const submit = document.getElementById('grocery-submit');
        if (submit.disabled) return undefined;
        submit.disabled = true;
        groceryError.textContent = '';

        const at = new Date().toISOString();
        const entry = { at, item, qty: `${wholeNumber(qty)} ${unitLabel(unit, qty)}`, source, cost };
        let photoFailed = false;
        if (groceryPhoto) {
            const photo = groceryPhoto;
            const photoId = `g${Date.now()}`;
            try {
                await photoStore('readwrite', (store) => store.put(photo, photoId));
                entry.photoId = photoId;
            } catch {
                photoFailed = true;
            }
        }

        loadRecords();
        groceryHistory.unshift(entry);
        if (addStock) {
            if (!isInStore(product)) setInStore([product], true);
            product.stock += qty;
            stockMovements.push({ at, productId: product.id, type: 'in', qty, note: `Bought from ${source}` });
        }
        const saved = saveRecords();
        submit.disabled = false;
        groceryDialog.close();
        render();
        if (!saved) toast('Added, but this browser could not save it.');
        else if (photoFailed) toast(`${item} was saved, but the photo could not be kept.`);
        else toast(addStock ? `${item} saved. Inventory now has ${product.stock}.` : `${item} saved to today's groceries.`);
        return undefined;
    }

    groceryForm.addEventListener('submit', (event) => {
        event.preventDefault();
        submitGrocery();
    });
    groceryForm.elements.itemName.addEventListener('input', syncGroceryProduct);
    groceryDialog.addEventListener('close', () => {
        stopCamera();
        setGroceryPhoto(null);
    });
    groceryFile.addEventListener('change', () => {
        const file = groceryFile.files[0];
        groceryFile.value = '';
        useGroceryFile(file);
    });

    document.addEventListener('pointerdown', (event) => {
        if (!groceryFab.contains(event.target)) setGroceryFab(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && groceryFab.classList.contains('is-open')) {
            setGroceryFab(false);
            groceryFabButton.focus();
        }
    });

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
        if (!product || !isInStore(product)) return;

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

    function clearSale() {
        state.pos.cart = [];
        state.pos.tendered = '';
        state.pos.utangName = '';
        state.pos.utangAmount = '';
        state.pos.lastSale = null;
    }

    function completeSale() {
        const { cart, payment, tendered } = state.pos;
        if (cart.length === 0) return;

        // Another tab may have sold something since this cart was started.
        loadRecords();
        const short = cart.map((item) => ({ ...item, product: findProduct(item.productId) }))
            .find((item) => item.qty > item.product.stock);
        if (short) {
            render();
            toast(`Only ${short.product.stock} ${unitLabel(short.product.unit, short.product.stock)} of ${short.product.name} left. Lower the quantity first.`);
            return;
        }

        const total = cartTotal();
        let customer = '';
        let utang = 0;
        let detail = `${peso(total)} paid by ${payment}.`;

        if (payment === 'Utang') {
            customer = state.pos.utangName.trim().replace(/\s+/g, ' ');
            utang = state.pos.utangAmount === '' ? total : roundMoney(state.pos.utangAmount);

            if (!customer) {
                toast('Add the customer\'s name for this utang.');
                return;
            }
            if (!Number.isFinite(utang) || utang <= 0) {
                toast('Enter how much of the total is utang.');
                return;
            }
            if (utang > total) {
                toast(`Utang cannot be more than the ${peso(total)} total.`);
                return;
            }
            detail = `${peso(utang)} added to ${customer}'s utang.`;
            if (utang < total) detail += ` ${peso(total - utang)} paid now.`;
        } else if (payment === 'Cash' && tendered !== '') {
            const change = roundMoney(Number(tendered) - total);
            if (!Number.isFinite(change) || change < 0) {
                toast(`Cash received is less than the ${peso(total)} total.`);
                return;
            }
            detail += ` Change: ${peso(change)}.`;
        }

        const { sale, saved } = recordSale({ cart, payment, customer, utang });
        clearSale();
        state.pos.payment = 'Cash';
        state.pos.lastSale = { id: sale.id, detail };
        render();
        toast(saved
            ? `Sale ${sale.id} recorded.`
            : `Sale ${sale.id} recorded, but this browser could not save it. It will be lost on refresh.`);
    }

    // ----------------------------------------------------------------------
    // AI page actions
    // ----------------------------------------------------------------------

    function askMari(text) {
        const question = text.trim();
        if (!question) return;
        state.ai.messages.push(
            { from: 'you', text: question },
            { from: 'mari', text: 'I can\'t answer yet because no AI is connected. My reply will show here once it is.' }
        );
        state.ai.draft = '';
        render();
        const list = document.getElementById('chat-list');
        if (list) list.scrollTop = list.scrollHeight;
    }

    function setReceiptPhoto(file) {
        if (file && !file.type.startsWith('image/')) {
            toast('Choose a picture, like a JPG or PNG.');
            return;
        }
        if (state.ai.photoUrl) URL.revokeObjectURL(state.ai.photoUrl);
        state.ai.photoUrl = file ? URL.createObjectURL(file) : '';
        render();
    }

    async function saveReceipt() {
        if (state.ai.saving) return undefined;
        if (state.account.authLoading) return toast('Still checking your account. Try again in a moment.');
        const stop = (message, fieldId) => {
            toast(message);
            document.getElementById(fieldId)?.focus();
        };
        const typed = state.ai.store.trim().replace(/\s+/g, ' ');
        if (!typed) return stop('Enter where you bought these.', 'receipt-store');
        const store = marketStores().find((name) => name.toLowerCase() === typed.toLowerCase()) || typed;

        // Rows left completely blank are skipped.
        const filled = state.ai.rows.filter((row) => row.name.trim() || row.total.trim());
        if (filled.length === 0) return stop('Add at least one item.', `receipt-name-${state.ai.rows[0].id}`);
        const lines = [];
        for (const row of filled) {
            const line = readReceiptRow(row);
            if (line.problem) {
                return stop(line.field === 'total' ? `Enter the amount you paid for ${line.product.name}.` : line.problem, `receipt-${line.field}-${row.id}`);
            }
            if (lines.some((other) => other.product === line.product)) {
                return stop(`${line.product.name} is listed twice. Combine them into one line.`, `receipt-name-${row.id}`);
            }
            lines.push(line);
        }

        const at = new Date().toISOString();
        const entries = lines.map(({ product, cost }) => ({ productId: product.id, store, price: cost, at }));
        let saved = true;
        if (state.account.user) {
            // Save to the account first. If that fails, nothing changes and the receipt stays filled in.
            state.ai.saving = true;
            render();
            try {
                await sendMarketPrices(entries);
            } catch (error) {
                toast(`${error.message} No costs were changed.`);
                return undefined;
            } finally {
                state.ai.saving = false;
                render();
            }
            if (marketStatus === 'ready') marketPrices.push(...entries);
            else loadAccountPrices();
        } else {
            loadMarketPrices();
            marketPrices.push(...entries);
            saved = saveMarketPrices();
        }
        lines.forEach(({ product, cost }) => {
            saved = savePrice(product, 'cost', cost) && saved;
        });

        if (state.ai.photoUrl) URL.revokeObjectURL(state.ai.photoUrl);
        Object.assign(state.ai, { photoUrl: '', store: '', rows: [newReceiptRow()], saved: true });
        render();
        toast(saved
            ? `Updated the cost of ${lines.length} ${lines.length === 1 ? 'product' : 'products'} from ${store}.`
            : 'Costs changed, but this browser could not save them.');
        return undefined;
    }

    async function removeMarketPrice(productId, store) {
        if (state.account.user) {
            try {
                await marketRequest('DELETE', { productId, store });
            } catch (error) {
                toast(error.message);
                return;
            }
        }
        loadMarketPrices();
        marketPrices = marketPrices.filter((entry) => entry.productId !== productId || entry.store !== store);
        if (!state.account.user) saveMarketPrices();
        refreshMarketCard();
        toast(`${store} price removed. Your cost in Products did not change.`);
    }

    // Moves prices noted without an account into the signed-in account.
    async function moveBrowserPrices(button) {
        button.disabled = true;
        const entries = readBrowserPrices().filter((entry) => findProduct(entry.productId));
        try {
            await sendMarketPrices(entries);
        } catch (error) {
            button.disabled = false;
            toast(error.message);
            return;
        }
        window.localStorage.removeItem(MARKET_PRICES_KEY);
        await loadAccountPrices();
        toast('Prices added to your account.');
    }

    // ----------------------------------------------------------------------
    // Products: choose what the store sells
    // ----------------------------------------------------------------------

    function changeInStore(list, inStore) {
        const changed = list.filter((product) => isInStore(product) !== inStore);
        if (changed.length === 0) return;
        const saved = setInStore(changed, inStore);
        render();

        const [first] = changed;
        const name = changed.length === 1 ? first.name : `${changed.length} products`;
        if (!saved) toast('Changed, but this browser could not save it.');
        else if (!inStore) toast(`${name} removed from your store. Stock counts are kept.`);
        else if (changed.every((product) => product.stock <= 0)) toast(`${name} added. Use Stock in to enter how many you have.`);
        else if (changed.length === 1) toast(`${name} added with ${first.stock} on hand.`);
        else toast(`${name} added to your store.`);
    }

    // ----------------------------------------------------------------------
    // Event handlers
    // ----------------------------------------------------------------------

    view.addEventListener('dblclick', (event) => {
        const button = event.target.closest('.price-cell')?.querySelector('.price-edit');
        if (button) startPriceEdit(button);
    });

    // Enter or Space on a focused amount also opens it (a keyboard click has no click count).
    view.addEventListener('click', (event) => {
        const button = event.target.closest('.price-edit');
        if (button && event.detail === 0) startPriceEdit(button);
    });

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
                clearSale();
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
                        marketStatus = 'ready';
                        loadMarketPrices();
                        syncSidebarAccountLink();
                        render();
                        toast('Signed out.');
                    })
                    .catch((error) => toast(error.message || 'Could not sign out.'));
                break;
            case 'remove-gcash-qr':
                removeGcashQr();
                break;
            case 'complete-sale':
                completeSale();
                break;
            case 'set-inventory-status':
                state.inventory.status = target.dataset.status;
                render();
                break;
            case 'set-products-show':
                state.products.show = target.dataset.show;
                render();
                break;
            case 'bulk-in-store': {
                const { filtered } = getProductsView();
                changeInStore(filtered, !filtered.every(isInStore));
                break;
            }
            case 'open-product-dialog':
                if (dialogEl) dialogEl.showModal();
                break;
            case 'close-product-dialog':
                if (dialogEl) dialogEl.close();
                break;
            case 'calc-add':
                calculator.expenses.push({ name: '', amount: '' });
                saveCalculator();
                render();
                document.getElementById(`calc-name-${calculator.expenses.length - 1}`).focus();
                break;
            case 'calc-remove':
                calculator.expenses.splice(Number(target.dataset.index), 1);
                saveCalculator();
                render();
                break;
            case 'use-price': {
                const line = getPricePlan().lines?.find((entry) => entry.product.id === target.dataset.id);
                if (!line) break;
                const saved = savePrice(line.product, 'price', line.recommended);
                updateCalculatorResults();
                toast(saved
                    ? `${line.product.name} now sells for ${peso(line.recommended)}.`
                    : 'Price changed, but this browser could not save it.');
                break;
            }
            case 'receipt-add-row': {
                const row = newReceiptRow();
                state.ai.rows.push(row);
                render();
                document.getElementById(`receipt-name-${row.id}`).focus();
                break;
            }
            case 'receipt-remove-row':
                state.ai.rows = state.ai.rows.filter((row) => String(row.id) !== target.dataset.id);
                if (state.ai.rows.length === 0) state.ai.rows.push(newReceiptRow());
                render();
                break;
            case 'receipt-remove-photo':
                setReceiptPhoto(null);
                break;
            case 'receipt-save':
                saveReceipt();
                break;
            case 'market-remove':
                removeMarketPrice(target.dataset.id, target.dataset.store);
                break;
            case 'market-move':
                moveBrowserPrices(target);
                break;
            case 'market-retry':
                loadAccountPrices();
                break;
            case 'chat-idea':
                askMari(target.textContent);
                break;
            case 'open-stock-dialog':
                openStockDialog(target.dataset.type);
                break;
            case 'close-dialog':
                target.closest('dialog').close();
                break;
            case 'toggle-grocery-fab':
                setGroceryFab(!groceryFab.classList.contains('is-open'));
                break;
            case 'grocery-add':
                setGroceryFab(false);
                if (target.dataset.mode === 'picture') {
                    groceryFile.click();
                } else {
                    openGroceryDialog(target.dataset.mode);
                    if (target.dataset.mode === 'camera') startCamera();
                }
                break;
            case 'grocery-camera':
                startCamera();
                break;
            case 'grocery-snap':
                snapPhoto();
                break;
            case 'grocery-pick':
                groceryFile.click();
                break;
            case 'grocery-remove-photo':
                setGroceryPhoto(null);
                showPhotoState('note', 'No photo added.');
                break;
            case 'view-photo':
                viewPhoto(target.dataset.id);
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

        if (target.dataset.receiptRow) {
            const row = findReceiptRow(target.dataset.receiptRow);
            row[target.dataset.receiptField] = target.value;
            document.getElementById(`receipt-result-${row.id}`).innerHTML = receiptRowResult(row);
        } else if (target.id === 'receipt-store') {
            state.ai.store = target.value;
        } else if (target.id === 'chat-input') {
            state.ai.draft = target.value;
        } else if (target.dataset.calcName || target.dataset.calcAmount || target.dataset.calcField) {
            const { calcName, calcAmount, calcField } = target.dataset;
            if (calcName) calculator.expenses[calcName].name = target.value;
            else if (calcAmount) calculator.expenses[calcAmount].amount = target.value;
            else calculator[calcField] = target.value;
            saveCalculator();
            if (!calcName) updateCalculatorResults();
        } else if (target.id === 'pos-search') {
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

        if (target.dataset.storeId) {
            changeInStore([findProduct(target.dataset.storeId)], target.checked);
        } else if (target.id === 'products-category-select') {
            state.products.category = target.value;
            updateProductResults();
        } else if (target.id === 'receipt-file') {
            if (target.files && target.files[0]) setReceiptPhoto(target.files[0]);
        } else if (target.id === 'gcash-qr-input') {
            handleGcashQrFile(target.files && target.files[0]);
            target.value = '';
        }
    });

    document.addEventListener('submit', (event) => {
        if (event.target.id !== 'chat-form') return;
        event.preventDefault();
        askMari(state.ai.draft);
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
        if (event.key === MARKET_PRICES_KEY || event.key === CALCULATOR_KEY) {
            loadMarketPrices();
            loadCalculator();
            render();
            return;
        }
        if (event.key === STORE_DATA_KEY || event.key === PRICES_KEY || event.key === MY_PRODUCTS_KEY || event.key === null) {
            loadPrices();
            loadRecords();
            loadMyProducts();
            loadMarketPrices();
            loadCalculator();
            render();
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

    loadPrices();
    loadRecords();
    loadMyProducts();
    loadMarketPrices();
    loadCalculator();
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
    showSocialResult();
})();
