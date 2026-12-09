const name = 'sid';
const secret = process.env.COOKIE_SECRET;
const ttlMs = Number(process.env.SESSION_TTL_MS ?? 3_600_000);
const secureSetting = process.env.COOKIE_SECURE;

if (!secret || secret.trim().length < 32) {
  throw new Error('Set COOKIE_SECRET to at least 32 random characters');
}
if (!Number.isSafeInteger(ttlMs) || ttlMs < 1000 || ttlMs > 2_147_483_647) {
  throw new Error('SESSION_TTL_MS must be an integer between 1000 and 2147483647');
}
if (secureSetting !== undefined && !['true', 'false'].includes(secureSetting)) {
  throw new Error('COOKIE_SECURE must be true or false');
}

const options = Object.freeze({
  path: '/',
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production' || secureSetting === 'true',
  signed: true,
});

function read(req) {
  const id = req.signedCookies[name];
  return typeof id === 'string' && /^[a-f0-9]{64}$/.test(id) ? id : null;
}

module.exports = { name, secret, ttlMs, options, read };
