/* ==========================================================================
   Sarimi - product list
   Add or edit products here. Loaded before script.js, which uses this list.

   id       never change or reuse it: saved sales use it to find the product
   price    what the customer pays
   cost     what the store paid
   stock    starting count only; after the first sale the app keeps its own

   Products added here later show up unticked on the Products page. Tick the ones
   the store sells to use them in Inventory and POS; their stock starts at 0.

   A price or cost edited on the Products page is saved in the browser and is
   used there instead of the one below.

   reorder  stock level that triggers the low stock alert
   demand   'top', 'favorite', or 'regular'
   ========================================================================== */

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
    { id: 'p13', name: 'Surf Cherry Blossom 65g', category: 'Household', unit: 'sachet', price: 8.00, cost: 6.25, stock: 10, reorder: 20, barcode: 'ZS-0013', image: 'images/p13-surf-cherry-blossom.svg', demand: 'regular' },
    { id: 'p14', name: 'Nescafe Classic Coffee 2g', category: 'Beverages', unit: 'sachet', price: 4.00, cost: 3.10, stock: 60, reorder: 20, barcode: 'ZS-0014', image: 'images/p14-nescafe-classic.svg', demand: 'favorite' },
    { id: 'p15', name: 'Milo Chocolate Drink 24g', category: 'Beverages', unit: 'sachet', price: 12.00, cost: 9.75, stock: 40, reorder: 15, barcode: 'ZS-0015', image: 'images/p15-milo-sachet.svg', demand: 'favorite' },
    { id: 'p16', name: 'C2 Green Tea Apple 230ml', category: 'Beverages', unit: 'bottle', price: 17.00, cost: 14.00, stock: 24, reorder: 10, barcode: 'ZS-0016', image: 'images/p16-c2-apple.svg', demand: 'favorite' },
    { id: 'p17', name: 'Tang Orange Juice 19g', category: 'Beverages', unit: 'sachet', price: 21.00, cost: 17.25, stock: 30, reorder: 10, barcode: 'ZS-0017', image: 'images/p17-tang-orange.svg', demand: 'regular' },
    { id: 'p18', name: 'Nissin Cup Noodles Beef 40g', category: 'Instant Noodles', unit: 'pack', price: 29.00, cost: 24.50, stock: 24, reorder: 8, barcode: 'ZS-0018', image: 'images/p18-cup-noodles-beef.svg', demand: 'favorite' },
    { id: 'p19', name: 'Payless Pancit Canton Kalamansi 65g', category: 'Instant Noodles', unit: 'pack', price: 13.00, cost: 10.75, stock: 36, reorder: 12, barcode: 'ZS-0019', image: 'images/p19-payless-kalamansi.svg', demand: 'regular' },
    { id: 'p20', name: 'Lucky Me Instant Mami Chicken 55g', category: 'Instant Noodles', unit: 'pack', price: 12.00, cost: 9.75, stock: 40, reorder: 12, barcode: 'ZS-0020', image: 'images/p20-lucky-me-mami.svg', demand: 'favorite' },
    { id: 'p21', name: '555 Sardines in Tomato Sauce 155g', category: 'Canned & Dairy', unit: 'can', price: 26.00, cost: 22.00, stock: 30, reorder: 10, barcode: 'ZS-0021', image: 'images/p21-555-sardines.svg', demand: 'top' },
    { id: 'p22', name: 'Century Tuna Flakes in Oil 155g', category: 'Canned & Dairy', unit: 'can', price: 39.00, cost: 33.50, stock: 24, reorder: 8, barcode: 'ZS-0022', image: 'images/p22-century-tuna.svg', demand: 'favorite' },
    { id: 'p23', name: 'Argentina Corned Beef 150g', category: 'Canned & Dairy', unit: 'can', price: 42.00, cost: 36.00, stock: 24, reorder: 8, barcode: 'ZS-0023', image: 'images/p23-argentina-corned-beef.svg', demand: 'favorite' },
    { id: 'p24', name: 'Alaska Condensada 300ml', category: 'Canned & Dairy', unit: 'can', price: 48.00, cost: 41.50, stock: 18, reorder: 6, barcode: 'ZS-0024', image: 'images/p24-alaska-condensada.svg', demand: 'regular' },
    { id: 'p25', name: 'Silver Swan Vinegar 385ml', category: 'Condiments', unit: 'bottle', price: 22.00, cost: 18.00, stock: 18, reorder: 6, barcode: 'ZS-0025', image: 'images/p25-silver-swan-vinegar.svg', demand: 'regular' },
    { id: 'p26', name: 'UFC Banana Ketchup 320g', category: 'Condiments', unit: 'bottle', price: 32.00, cost: 27.00, stock: 16, reorder: 6, barcode: 'ZS-0026', image: 'images/p26-ufc-ketchup.svg', demand: 'regular' },
    { id: 'p27', name: 'Magic Sarap Seasoning 8g', category: 'Condiments', unit: 'sachet', price: 5.00, cost: 3.90, stock: 70, reorder: 24, barcode: 'ZS-0027', image: 'images/p27-magic-sarap.svg', demand: 'top' },
    { id: 'p28', name: 'Chippy Barbecue 27g', category: 'Snacks', unit: 'pack', price: 9.00, cost: 7.25, stock: 40, reorder: 12, barcode: 'ZS-0028', image: 'images/p28-chippy-barbecue.svg', demand: 'favorite' },
    { id: 'p29', name: 'Nova Multigrain Chips 40g', category: 'Snacks', unit: 'pack', price: 18.00, cost: 14.75, stock: 30, reorder: 10, barcode: 'ZS-0029', image: 'images/p29-nova-chips.svg', demand: 'favorite' },
    { id: 'p30', name: 'Cream Silk Conditioner 11ml', category: 'Personal Care', unit: 'sachet', price: 7.00, cost: 5.60, stock: 60, reorder: 20, barcode: 'ZS-0030', image: 'images/p30-cream-silk.svg', demand: 'regular' },
    { id: 'p31', name: 'Palmolive Shampoo 12ml', category: 'Personal Care', unit: 'sachet', price: 7.00, cost: 5.60, stock: 60, reorder: 20, barcode: 'ZS-0031', image: 'images/p31-palmolive-shampoo.svg', demand: 'favorite' },
    { id: 'p32', name: 'Colgate Toothpaste 22g', category: 'Personal Care', unit: 'piece', price: 25.00, cost: 20.50, stock: 20, reorder: 8, barcode: 'ZS-0032', image: 'images/p32-colgate-toothpaste.svg', demand: 'regular' },
    { id: 'p33', name: 'Joy Dishwashing Liquid Lemon 20ml', category: 'Household', unit: 'sachet', price: 8.00, cost: 6.40, stock: 48, reorder: 16, barcode: 'ZS-0033', image: 'images/p33-joy-lemon.svg', demand: 'regular' }
];
