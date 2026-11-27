const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const file = process.env.DB_PATH || './data/shop.db';
fs.mkdirSync(path.dirname(file), { recursive: true });

const db = new Database(file);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  created TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  sale_price REAL,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  sizes TEXT DEFAULT 'S,M,L,XL',
  stock INTEGER DEFAULT 0,
  created TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  email TEXT NOT NULL,
  total REAL NOT NULL,
  status TEXT NOT NULL,
  method TEXT NOT NULL,
  address TEXT NOT NULL,
  items TEXT NOT NULL,
  created TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

function hash(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
}
function verify(pw, stored) {
  const salt = stored.split(':')[0];
  return hash(pw, salt) === stored;
}

// Maakt automatisch een beheerder aan op basis van de environment variables.
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(process.env.ADMIN_EMAIL.toLowerCase());
  if (!exists) {
    db.prepare("INSERT INTO users (name, email, hash, role) VALUES ('Beheerder', ?, ?, 'admin')")
      .run(process.env.ADMIN_EMAIL.toLowerCase(), hash(process.env.ADMIN_PASSWORD));
  }
}

module.exports = { db, hash, verify };
