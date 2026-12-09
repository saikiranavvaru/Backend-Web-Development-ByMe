const users = require('../db/userRepository');
const cookie = require('../config/sessionCookie');
const sessions = require('../session/sessionStore');

function unauthorized(res) {
  return res.status(401).json({
    error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
  });
}

async function requireSession(req, res, next) {
  const id = cookie.read(req);
  const session = id && sessions.get(id);
  if (!session) return unauthorized(res);

  const user = await users.findIdentityById(session.userId);
  if (!user) {
    sessions.destroy(id);
    return unauthorized(res);
  }
  if (sessions.get(id) !== session) return unauthorized(res);

  req.user = user;
  next();
}

module.exports = requireSession;
