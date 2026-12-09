const express = require('express');
const bcrypt = require('bcryptjs');
const users = require('../db/userRepository');
const cookie = require('../config/sessionCookie');
const sessions = require('../session/sessionStore');
const requireSession = require('../middleware/requireSession');

const router = express.Router();
// A fixed cost-10 hash used only to compare passwords for unknown accounts.
const dummyHash = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    || typeof password !== 'string' || !password.length || bcrypt.truncates(password)) {
    return res.status(400).json({
      error: { code: 'INVALID_INPUT', message: 'Provide a valid email and password' },
    });
  }

  const user = await users.findCredentialsByEmail(normalizedEmail);
  const validPassword = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
  if (!user || !validPassword) {
    return res.status(401).json({
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
    });
  }

  const previousId = cookie.read(req);
  if (previousId) sessions.destroy(previousId);
  const id = sessions.create(user.id);
  res.cookie(cookie.name, id, { ...cookie.options, maxAge: cookie.ttlMs });
  return res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

router.get('/me', requireSession, (req, res) => res.json({ user: req.user }));

router.post('/logout', (req, res) => {
  const id = cookie.read(req);
  if (id) sessions.destroy(id);
  res.clearCookie(cookie.name, cookie.options);
  return res.status(204).end();
});

module.exports = router;
