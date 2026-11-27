const router = require('express').Router();
const { db } = require('../db');
const { requireAuth } = require('../middleware/auth');
const providers = require('../payments');

const FREE_SHIPPING_FROM = 75;
const SHIPPING_COST = 4.95;

router.get('/methods', (req, res) => {
  res.json(Object.entries(providers).map(([id, p]) => ({ id, label: p.label })));
});

router.get('/', requireAuth, (req, res) => {
  res.json(db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id));
});

router.post('/', requireAuth, (req, res) => {
  const { items, address, method } = req.body || {};
  const provider = providers[method];
  if (!provider) return res.status(400).json({ error: 'Kies een betaalmethode.' });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Je winkelmand is leeg.' });
  if (!address || !address.street || !address.zip || !address.city) return res.status(400).json({ error: 'Vul je bezorgadres in.' });

  let subtotal = 0;
  const lines = [];
  for (const item of items) {
    const p = db.prepare('SELECT * FROM products WHERE id = ?').get(item.id);
    const qty = Math.max(1, parseInt(item.qty, 10) || 1);
    if (!p || p.stock < qty) return res.status(400).json({ error: `${p ? p.name : 'Dit product'} is niet op voorraad.` });
    const price = p.sale_price ?? p.price;
    subtotal += price * qty;
    lines.push({ id: p.id, name: p.name, size: item.size, qty, price });
  }
  const total = Math.round((subtotal + (subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST)) * 100) / 100;

  const orderId = db.prepare(
    'INSERT INTO orders (user_id, email, total, status, method, address, items) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, req.user.email, total, 'new', method, JSON.stringify(address), JSON.stringify(lines)).lastInsertRowid;

  for (const l of lines) db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(l.qty, l.id);

  const pay = provider.start({ id: orderId, total });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(pay.status, orderId);
  res.json({ id: orderId, total, ...pay });
});

module.exports = router;
