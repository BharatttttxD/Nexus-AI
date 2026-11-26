const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const { getRedisClient } = require('./config/redis');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;
const MONGO_URI = (process.env.MONGO_URI || 'mongodb://mongodb:27017/nexusai').trim();

app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

// Mount routes
app.use('/', authRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'auth-service',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Database & Server Startup
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`[Auth Service] Connected to MongoDB at ${MONGO_URI}`);

    // Pre-warm Redis connection
    await getRedisClient();

    app.listen(PORT, () => {
      console.log(`🔐 NexusAI Auth Service listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('[Auth Service] Fatal startup error:', error.message);
    // Allow starting even if DB connects slowly during container spin-up
    setTimeout(startServer, 3000);
  }
}

startServer();
