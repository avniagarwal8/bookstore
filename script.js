// State
let cart = [];   // [{ id, qty }]
const STORAGE_KEY = 'bookstore-cart';

const $ = (id) => document.getElementById(id);
const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
const findBook = (id) => books.find((b) => b.id === id);

// Cover colours per category (hue in degrees)
const HUES = { Fiction: 12, Technology: 205, Science: 160, Biography: 38, 'Self-help': 280 };
const hueFor = (cat) => HUES[cat] ?? 220;

function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ } }
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) cart = saved.filter((c) => findBook(c.id) && c.qty > 0);
  } catch (e) { /* ignore */ }
}

// ---------- Search, filter, sort ----------
function visibleBooks() {
  const q = $('search').value.trim().toLowerCase();
  const cat = $('category').value;
  const sort = $('sort').value;

  const result = books.filter((b) =>
    (cat === 'All' || b.category === cat) &&
    (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
  );

  result.sort((a, b) =>
    sort === 'price-asc' ? a.price - b.price :
    sort === 'price-desc' ? b.price - a.price :
    a.title.localeCompare(b.title)
  );
  return result;
}

function renderBooks() {
  const list = $('books');
  const result = visibleBooks();
  list.innerHTML = '';

  result.forEach((b) => {
    const li = document.createElement('li');
    li.className = 'book';

    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.style.setProperty('--h', hueFor(b.category));
    cover.setAttribute('aria-hidden', 'true');
    const coverTitle = document.createElement('span');
    coverTitle.textContent = b.title;
    cover.append(coverTitle);

    const title = document.createElement('h3');
    title.textContent = b.title;
    const author = document.createElement('p');
    author.className = 'author';
    author.textContent = b.author;
    const tag = document.createElement('p');
    tag.className = 'tag';
    tag.textContent = b.category;

    const foot = document.createElement('div');
    foot.className = 'book-foot';
    const price = document.createElement('strong');
    price.textContent = money(b.price);
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = 'Add to cart';
    add.setAttribute('aria-label', 'Add ' + b.title + ' to cart');
    add.addEventListener('click', () => addToCart(b.id));
    foot.append(price, add);

    li.append(cover, title, author, tag, foot);
    list.append(li);
  });

  $('result-count').textContent = result.length + (result.length === 1 ? ' book' : ' books') + ' found';
  $('no-results').hidden = result.length > 0;
}

function renderCategories() {
  const select = $('category');
  ['All', ...new Set(books.map((b) => b.category))].forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c === 'All' ? 'All categories' : c;
    select.append(opt);
  });
}

// ---------- Cart ----------
function addToCart(id) {
  const line = cart.find((c) => c.id === id);
  if (line) line.qty++; else cart.push({ id, qty: 1 });
  $('checkout-msg').textContent = '';
  renderCart();
}
function changeQty(id, delta) {
  const line = cart.find((c) => c.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((c) => c.id !== id);
  renderCart();
}
function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  renderCart();
}
function cartTotal() { return cart.reduce((sum, c) => sum + findBook(c.id).price * c.qty, 0); }
function cartCount() { return cart.reduce((sum, c) => sum + c.qty, 0); }

function renderCart() {
  const list = $('cart-items');
  list.innerHTML = '';
  cart.forEach((c) => {
    const b = findBook(c.id);
    const li = document.createElement('li');

    const info = document.createElement('div');
    const t = document.createElement('strong');
    t.textContent = b.title;
    const a = document.createElement('span');
    a.textContent = b.author + ' · ' + money(b.price);
    info.append(t, a);

    const qty = document.createElement('div');
    qty.className = 'qty';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', 'Decrease quantity of ' + b.title);
    minus.addEventListener('click', () => changeQty(c.id, -1));
    const n = document.createElement('span');
    n.textContent = c.qty;
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', 'Increase quantity of ' + b.title);
    plus.addEventListener('click', () => changeQty(c.id, 1));
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'plain';
    del.textContent = 'Remove';
    del.setAttribute('aria-label', 'Remove ' + b.title + ' from cart');
    del.addEventListener('click', () => removeFromCart(c.id));
    qty.append(minus, n, plus, del);

    li.append(info, qty);
    list.append(li);
  });

  $('cart-empty').hidden = cart.length > 0;
  $('cart-footer').hidden = cart.length === 0;
  $('total').textContent = money(cartTotal());
  $('cart-count').textContent = cartCount();
  save();
}

// ---------- Drawer ----------
function openCart() {
  $('cart').hidden = false;
  $('backdrop').hidden = false;
  $('cart-toggle').setAttribute('aria-expanded', 'true');
  $('cart-close').focus();
}
function closeCart() {
  $('cart').hidden = true;
  $('backdrop').hidden = true;
  $('cart-toggle').setAttribute('aria-expanded', 'false');
  $('cart-toggle').focus();
}

// ---------- Events ----------
['input', 'change'].forEach((evt) => {
  $('search').addEventListener(evt, renderBooks);
  $('category').addEventListener(evt, renderBooks);
  $('sort').addEventListener(evt, renderBooks);
});
$('reset-btn').addEventListener('click', () => {
  $('search').value = '';
  $('category').value = 'All';
  renderBooks();
  $('search').focus();
});
$('cart-toggle').addEventListener('click', openCart);
$('cart-close').addEventListener('click', closeCart);
$('backdrop').addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('cart').hidden) closeCart(); });
$('clear-btn').addEventListener('click', () => { if (confirm('Remove all books from your cart?')) { cart = []; renderCart(); } });
$('checkout-btn').addEventListener('click', () => {
  // Demo only: a real store would send the order to a backend here
  const total = cartTotal();
  cart = [];
  renderCart();
  $('checkout-msg').textContent = 'Thank you! Your order of ' + money(total) + ' was placed (demo).';
});

// Start
load();
renderCategories();
renderBooks();
renderCart();
