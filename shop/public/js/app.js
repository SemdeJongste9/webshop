const C = window.CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = n => '€' + Number(n).toFixed(2).replace('.', ',');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function api(path, body, method) {
  const opts = { method: method || (body ? 'POST' : 'GET'), headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const r = await fetch('/api' + path, opts);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Er ging iets mis.');
  return data;
}

const cart = {
  get() { return JSON.parse(localStorage.getItem('cart') || '[]'); },
  save(c) { localStorage.setItem('cart', JSON.stringify(c)); this.badge(); },
  badge() {
    const n = this.get().reduce((a, i) => a + i.qty, 0);
    $$('.cart-n').forEach(el => el.textContent = n ? `(${n})` : '');
  },
  add(product, size) {
    const c = this.get();
    const found = c.find(i => i.id === product.id && i.size === size);
    if (found) found.qty++;
    else c.push({ id: product.id, name: product.name, price: product.sale_price ?? product.price, image: product.image, size, qty: 1 });
    this.save(c);
  }
};

function card(p) {
  const pct = p.sale_price ? Math.round(100 - (p.sale_price / p.price) * 100) : 0;
  return `<a class="card" href="/product.html?p=${encodeURIComponent(p.slug)}">
    <div class="ph">
      ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : ''}
      ${pct ? `<span class="badge">-${pct}%</span>` : ''}
      ${p.stock < 1 ? '<span class="badge out">Uitverkocht</span>' : ''}
    </div>
    <h3>${esc(p.name)}</h3>
    <p>${p.sale_price ? `<s>${eur(p.price)}</s> <b class="sale">${eur(p.sale_price)}</b>` : eur(p.price)}</p>
  </a>`;
}

const empty = msg => `<p class="empty">${msg}</p>`;

async function layout() {
  const me = await api('/auth/me').catch(() => null);
  $('#header').innerHTML = `
    <div class="bar"><div class="marquee"><span>${C.announcement.map(esc).join(' &nbsp;•&nbsp; ')}</span></div></div>
    <header class="top">
      <button id="menu" aria-label="Menu openen">☰</button>
      <a class="logo" href="/">${esc(C.brand)}</a>
      <nav id="nav">${C.categories.map(c => `<a href="/shop.html?cat=${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}</nav>
      <div class="icons">
        <a class="hide-m" href="/shop.html">Shop</a>
        <a href="/account.html">${me ? esc(me.name.split(' ')[0]) : 'Inloggen'}</a>
        ${me && me.role === 'admin' ? '<a href="/admin.html">Beheer</a>' : ''}
        <a href="/checkout.html">Mand <span class="cart-n"></span></a>
      </div>
    </header>`;
  $('#menu').onclick = () => $('#nav').classList.toggle('open');
  $('#footer').innerHTML = `<footer><b>${esc(C.brand)}</b><p>Betalen via bankoverschrijving of PayPal · Retourneren binnen 14 dagen</p><p>© ${new Date().getFullYear()} ${esc(C.brand)}</p></footer>`;
  cart.badge();
  return me;
}
