const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { createClient } = require('redis');
const { createProxyMiddleware, fixRequestBody } = require('http-proxy-middleware');
const errorHandler = require('./middleware/errorHandler');
const { createRateLimiter } = require('./middleware/rateLimiter');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const REDIS_URL = (process.env.REDIS_URL || 'redis://redis:6379').trim();

// Target Microservices
const AUTH_SERVICE_URL = (process.env.AUTH_SERVICE_URL || 'http://auth-service:4001').trim();
const PAYMENT_SERVICE_URL = (process.env.PAYMENT_SERVICE_URL || 'http://payment-service:4002').trim();
const AI_ORCHESTRATOR_URL = (process.env.AI_ORCHESTRATOR_URL || 'http://ai-orchestrator:4003').trim();

// 1. Logger & CORS
app.use(morgan('dev'));
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. Redis Client Setup
let redisClient = null;
(async () => {
  try {
    redisClient = createClient({ url: REDIS_URL });
    redisClient.on('error', (err) => console.warn('[Redis Gateway Warning]:', err.message));
    redisClient.on('connect', () => console.log('[Redis Gateway] Connected successfully'));
    await redisClient.connect();
  } catch (err) {
    console.warn('[Redis Gateway] Running in fallback mode without Redis:', err.message);
  }
})();

// 3. Body Parser (JSON & URL-Encoded)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 4. Rate Limiter Middleware
app.use((req, res, next) => {
  const limiter = createRateLimiter(redisClient);
  return limiter(req, res, next);
});

// 5. System Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-gateway',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    redis: redisClient && redisClient.isOpen ? 'connected' : 'disconnected',
    targets: {
      auth: AUTH_SERVICE_URL,
      payment: PAYMENT_SERVICE_URL,
      orchestrator: AI_ORCHESTRATOR_URL
    }
  });
});

// Helper proxy option factory
const makeProxyOptions = (target) => ({
  target,
  changeOrigin: true,
  on: {
    proxyReq: fixRequestBody,
    error: (err, req, res) => {
      console.error(`[Gateway Proxy Error] Target: ${target}`, err.message);
      if (!res.headersSent) {
        res.status(503).json({
          success: false,
          error: {
            message: `Service at ${target} is currently unreachable`,
            details: err.message
          }
        });
      }
    }
  }
});

// 6. Reverse Proxy Routes
// /api/auth/* -> auth-service:4001
app.use('/api/auth', createProxyMiddleware(makeProxyOptions(AUTH_SERVICE_URL)));

// /api/payments/* -> payment-service:4002
app.use('/api/payments', createProxyMiddleware(makeProxyOptions(PAYMENT_SERVICE_URL)));

// /api/ai/* -> ai-orchestrator:4003
app.use('/api/ai', createProxyMiddleware(makeProxyOptions(AI_ORCHESTRATOR_URL)));

// 7. Centralized Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 NexusAI API Gateway running on port ${PORT}`);
  console.log(`📡 Auth Service Proxy:       ${AUTH_SERVICE_URL}`);
  console.log(`💳 Payment Service Proxy:    ${PAYMENT_SERVICE_URL}`);
  console.log(`🧠 AI Orchestrator Proxy:    ${AI_ORCHESTRATOR_URL}`);
  console.log(`===============================================`);
});
