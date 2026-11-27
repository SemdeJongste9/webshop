const router = require('express').Router();
const { db } = require('../db');

router.get('/', (req, res) => {
  const { category } = req.query;
  const rows = category
    ? db.prepare('SELECT * FROM products WHERE category = ? ORDER BY id DESC').all(category)
    : db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  res.json(rows);
});

router.get('/:slug', (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
  if (!p) return res.status(404).json({ error: 'Product niet gevonden.' });
  res.json(p);
});

module.exports = router;
