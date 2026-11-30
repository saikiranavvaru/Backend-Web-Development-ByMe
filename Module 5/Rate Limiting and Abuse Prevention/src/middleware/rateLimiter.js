'use strict';

const rateLimit = require('express-rate-limit');

// The default store keeps counters in this Node.js process. In a multi-instance
// deployment, replace it with `new RedisStore({ sendCommand })` from
// `rate-limit-redis` (using a shared Redis client) so every instance sees the
// same counters; the in-memory store is insufficient behind a load balancer
// because each instance would otherwise maintain a separate limit.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

module.exports = authLimiter;
