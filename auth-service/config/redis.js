const { createClient } = require('redis');

const REDIS_URL = (process.env.REDIS_URL || 'redis://redis:6379').trim();

let redisClient = null;

async function getRedisClient() {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  try {
    redisClient = createClient({ url: REDIS_URL });
    redisClient.on('error', (err) => console.warn('[Auth Redis Warning]:', err.message));
    redisClient.on('connect', () => console.log('[Auth Redis] Connected successfully'));
    await redisClient.connect();
    return redisClient;
  } catch (err) {
    console.warn('[Auth Redis] Redis unavailable, fallback to DB only:', err.message);
    return null;
  }
}

module.exports = { getRedisClient };
