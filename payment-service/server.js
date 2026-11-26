const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const paymentRoutes = require('./routes/paymentRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4002;
const MONGO_URI = (process.env.MONGO_URI || 'mongodb://mongodb:27017/nexusai').trim();

app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

// Routes
app.use('/', paymentRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'payment-service',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`[Payment Service] Connected to MongoDB at ${MONGO_URI}`);

    app.listen(PORT, () => {
      console.log(`💳 NexusAI Payment Service listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('[Payment Service] DB startup error:', error.message);
    setTimeout(startServer, 3000);
  }
}

startServer();
