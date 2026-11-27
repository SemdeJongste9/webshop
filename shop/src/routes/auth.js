const router = require('express').Router();
const { db, hash, verify } = require('../db');
const { sign, current } = require('../middleware/auth');

function setSession(res, user) {
  res.cookie('token', sign(user), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 3600 * 1000 });
  res.json({ name: user.name, email: user.email, role: user.role });
}

router.post('/register', (req, res) => {
  const { name, email, password } = req.body || {};
  const mail = (email || '').trim().toLowerCase();
  if (!name || !/^\S+@\S+\.\S+$/.test(mail) || (password || '').length < 8) {
    return res.status(400).json({ error: 'Vul een naam, geldig e-mailadres en wachtwoord (minimaal 8 tekens) in.' });
  }
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(mail)) {
    return res.status(409).json({ error: 'Dit e-mailadres heeft al een account.' });
  }
  const id = db.prepare('INSERT INTO users (name, email, hash) VALUES (?, ?, ?)').run(name.trim(), mail, hash(password)).lastInsertRowid;
  setSession(res, { id, name: name.trim(), email: mail, role: 'customer' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get((email || '').trim().toLowerCase());
  if (!user || !verify(password || '', user.hash)) {
    return res.status(401).json({ error: 'E-mailadres of wachtwoord klopt niet.' });
  }
  setSession(res, user);
});

router.post('/logout', (req, res) => res.clearCookie('token').json({ ok: true }));
router.get('/me', (req, res) => res.json(current(req) || null));

module.exports = router;
