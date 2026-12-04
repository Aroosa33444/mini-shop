const CART_STORAGE_KEY = 'miniShopCartV1';
const DELIVERY_FEE = 60;

const products = [
  { id: 'p1', name: 'Canvas Tote Bag', price: 499, category: 'Accessories' },
  { id: 'p2', name: 'Ceramic Desk Mug', price: 349, category: 'Workspace' },
  { id: 'p3', name: 'A5 Dot Grid Notebook', price: 299, category: 'Stationery' },
  { id: 'p4', name: 'Wooden Pen Stand', price: 549, category: 'Workspace' },
  { id: 'p5', name: 'Cork Coaster Set', price: 249, category: 'Home' },
  { id: 'p6', name: 'Cable Organizer Pouch', price: 399, category: 'Tech' },
  { id: 'p7', name: 'Linen Bookmark Trio', price: 199, category: 'Stationery' },
  { id: 'p8', name: 'Mini Desk Lamp', price: 1299, category: 'Workspace' }
];

let cart = loadCart();

const productGridEl = document.getElementById('product-grid');
const cartContainerEl = document.getElementById('cart-container');
const cartCountEl = document.getElementById('cart-count');
const subtotalEl = document.getElementById('subtotal-amount');
const deliveryEl = document.getElementById('delivery-amount');
const grandTotalEl = document.getElementById('grand-total-amount');
const checkoutBtn = document.getElementById('checkout-btn');
const dialogEl = document.getElementById('checkout-dialog');
const checkoutItemsEl = document.getElementById('checkout-items');
const checkoutTotalEl = document.getElementById('checkout-total');
const confirmDemoBtn = document.getElementById('confirm-demo-btn');
const closeDialogBtn = document.getElementById('close-dialog-btn');

function formatINR(amount) {
  return amount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function findProductById(id) {
  return products.find((item) => item.id === id);
}

function addToCart(id) {
  const product = findProductById(id);
  if (!product) return;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
}

function changeQuantity(id, delta) {
  if (!cart[id]) return;
  const nextQty = cart[id] + delta;
  if (nextQty <= 0) {
    delete cart[id];
  } else {
    cart[id] = nextQty;
  }
  saveCart();
  renderCart();
}

function removeItem(id) {
  if (!cart[id]) return;
  delete cart[id];
  saveCart();
  renderCart();
}

function getCartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const product = findProductById(id);
      if (!product || qty <= 0) return null;
      return {
        product,
        qty,
        lineTotal: product.price * qty
      };
    })
    .filter(Boolean);
}

function renderProducts() {
  productGridEl.textContent = '';

  products.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';

    const categoryEl = document.createElement('span');
    categoryEl.className = 'product-category';
    categoryEl.textContent = product.category;

    const nameEl = document.createElement('h3');
    nameEl.className = 'product-name';
    nameEl.textContent = product.name;

    const priceEl = document.createElement('p');
    priceEl.className = 'product-price';
    priceEl.textContent = formatINR(product.price);

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-btn';
    addBtn.dataset.productId = product.id;
    addBtn.textContent = 'Add to Cart';
    addBtn.addEventListener('click', () => addToCart(product.id));

    card.append(categoryEl, nameEl, priceEl, addBtn);
    productGridEl.appendChild(card);
  });
}

function renderCart() {
  const entries = getCartEntries();

  const totalCount = entries.reduce((sum, entry) => sum + entry.qty, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const delivery = entries.length > 0 ? DELIVERY_FEE : 0;
  const grandTotal = subtotal + delivery;

  cartCountEl.textContent = String(totalCount);
  subtotalEl.textContent = formatINR(subtotal);
  deliveryEl.textContent = formatINR(delivery);
  grandTotalEl.textContent = formatINR(grandTotal);
  checkoutBtn.disabled = entries.length === 0;

  cartContainerEl.textContent = '';

  if (entries.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'empty-cart';
    emptyMsg.textContent = 'Your cart is empty. Add items from the catalog to start.';
    cartContainerEl.appendChild(emptyMsg);
    return;
  }

  const table = document.createElement('table');
  table.className = 'cart-table';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  ['Item', 'Qty', 'Total', ''].forEach((label) => {
    const th = document.createElement('th');
    th.textContent = label;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');

  entries.forEach(({ product, qty, lineTotal }) => {
    const row = document.createElement('tr');

    const nameTd = document.createElement('td');
    nameTd.textContent = product.name;

    const qtyTd = document.createElement('td');
    const qtyBox = document.createElement('div');
    qtyBox.className = 'qty-controls';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'qty-btn';
    decBtn.textContent = '-';
    decBtn.setAttribute('aria-label', `Decrease quantity of ${product.name}`);
    decBtn.addEventListener('click', () => changeQuantity(product.id, -1));

    const qtySpan = document.createElement('span');
    qtySpan.textContent = String(qty);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.textContent = '+';
    incBtn.setAttribute('aria-label', `Increase quantity of ${product.name}`);
    incBtn.addEventListener('click', () => changeQuantity(product.id, 1));

    qtyBox.append(decBtn, qtySpan, incBtn);
    qtyTd.appendChild(qtyBox);

    const lineTotalTd = document.createElement('td');
    lineTotalTd.textContent = formatINR(lineTotal);

    const removeTd = document.createElement('td');
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'x';
    removeBtn.setAttribute('aria-label', `Remove ${product.name}`);
    removeBtn.addEventListener('click', () => removeItem(product.id));
    removeTd.appendChild(removeBtn);

    row.append(nameTd, qtyTd, lineTotalTd, removeTd);
    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  cartContainerEl.appendChild(table);
}

function openCheckoutPreview() {
  const entries = getCartEntries();
  if (entries.length === 0) return;

  checkoutItemsEl.textContent = '';

  entries.forEach(({ product, qty, lineTotal }) => {
    const line = document.createElement('p');
    line.textContent = `${product.name} x ${qty} — ${formatINR(lineTotal)}`;
    checkoutItemsEl.appendChild(line);
  });

  const subtotal = entries.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const grandTotal = subtotal + DELIVERY_FEE;
  checkoutTotalEl.textContent = `Total (including ${formatINR(DELIVERY_FEE)} delivery): ${formatINR(grandTotal)}`;

  if (typeof dialogEl.showModal === 'function') {
    dialogEl.showModal();
  }
}

checkoutBtn.addEventListener('click', openCheckoutPreview);

closeDialogBtn.addEventListener('click', () => {
  dialogEl.close();
});

confirmDemoBtn.addEventListener('click', () => {
  cart = {};
  saveCart();
  renderCart();
  dialogEl.close();
});

renderProducts();
renderCart();
