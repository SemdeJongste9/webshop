const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'dev-only-secret';

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name, email: user.email }, SECRET, { expiresIn: '7d' });
}
function current(req) {
  try { return jwt.verify(req.cookies.token, SECRET); } catch { return null; }
}
function requireAuth(req, res, next) {
  const user = current(req);
  if (!user) return res.status(401).json({ error: 'Log eerst in.' });
  req.user = user;
  next();
}
function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Geen toegang.' });
    next();
  });
}

module.exports = { sign, current, requireAuth, requireAdmin };
