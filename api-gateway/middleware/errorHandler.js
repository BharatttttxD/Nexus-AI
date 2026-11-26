/**
 * Centralized Error Handling Middleware for NexusAI API Gateway
 */
function errorHandler(err, req, res, next) {
  const statusCode = err.status || err.statusCode || 500;
  console.error(`[Gateway Error] ${req.method} ${req.originalUrl}:`, err.message);

  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal API Gateway Error',
      status: statusCode,
      path: req.originalUrl,
      timestamp: new Date().toISOString()
    }
  });
}

module.exports = errorHandler;
