const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');

/**
 * Creates a rate limiting middleware configured with Redis or memory store
 * @param {import('redis').RedisClientType} redisClient
 */
function createRateLimiter(redisClient) {
  let store;

  if (redisClient && redisClient.isOpen) {
    store = new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
      prefix: 'nexus_rl:'
    });
  }

  return rateLimit({
    windowMs: 60 * 1000, // 1 minute window
    limit: 120, // 120 requests per minute per IP
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: store, // Falls back to in-memory if store is undefined
    message: {
      success: false,
      error: {
        message: 'Too many requests. Please slow down and try again shortly.',
        status: 429
      }
    }
  });
}

module.exports = { createRateLimiter };
