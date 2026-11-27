const router = require('express').Router();
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

router.use(requireAdmin);

const slugify = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

router.post('/products', (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.category || !(Number(b.price) > 0)) {
    return res.status(400).json({ error: 'Naam, categorie en een prijs boven 0 zijn verplicht.' });
  }
  try {
    db.prepare(
      'INSERT INTO products (slug, name, category, price, sale_price, description, image, sizes, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      slugify(b.name), b.name, b.category, Number(b.price),
      b.sale_price ? Number(b.sale_price) : null,
      b.description || '', b.image || '', b.sizes || 'S,M,L,XL', Number(b.stock) || 0
    );
    res.json({ ok: true });
  } catch {
    res.status(409).json({ error: 'Er bestaat al een product met deze naam.' });
  }
});

router.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

router.get('/orders', (req, res) => {
  res.json(db.prepare('SELECT * FROM orders ORDER BY id DESC').all());
});

router.post('/orders/:id/status', (req, res) => {
  const allowed = ['new', 'awaiting_payment', 'paid', 'shipped', 'cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ error: 'Ongeldige status.' });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(req.body.status, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
