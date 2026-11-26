const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const orchestratorRoutes = require('./routes/orchestratorRoutes');
const { ensureCollection } = require('./services/qdrantService');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4003;
const MONGO_URI = (process.env.MONGO_URI || 'mongodb://mongodb:27017/nexusai').trim();

app.use(morgan('dev'));
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Mount routes
app.use('/', orchestratorRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'ai-orchestrator',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    geminiConfigured: !!(process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_')),
    tavilyConfigured: !!(process.env.TAVILY_API_KEY && !process.env.TAVILY_API_KEY.includes('your_')),
    timestamp: new Date().toISOString()
  });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`[AI Orchestrator] Connected to MongoDB at ${MONGO_URI}`);

    // Try ensuring Qdrant collection
    await ensureCollection();

    app.listen(PORT, () => {
      console.log(`🧠 NexusAI Multi-Agent Orchestrator listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('[AI Orchestrator] DB startup error:', error.message);
    setTimeout(startServer, 3000);
  }
}

startServer();
