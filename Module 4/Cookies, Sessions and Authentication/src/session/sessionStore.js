const { randomBytes } = require('node:crypto');
const { ttlMs } = require('../config/sessionCookie');

const sessions = new Map();

// This process-local store is for development. Production needs shared storage.
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(id);
  }
}, Math.min(ttlMs, 60_000));
cleanup.unref();

function create(userId) {
  const id = randomBytes(32).toString('hex');
  sessions.set(id, { userId, expiresAt: Date.now() + ttlMs });
  return id;
}

function get(id) {
  const session = sessions.get(id);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(id);
    return null;
  }
  return session;
}

function destroy(id) {
  sessions.delete(id);
}

module.exports = { create, get, destroy };
