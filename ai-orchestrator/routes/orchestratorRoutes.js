const express = require('express');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const { orchestratorGraph } = require('../graph/stateGraph');
const Conversation = require('../models/Conversation');
const { REPORTS_DIR } = require('../services/pdfService');
const { searchSimilar, ensureCollection } = require('../services/qdrantService');

const router = express.Router();

/**
 * POST /execute
 * Executes the LangGraph Multi-Agent pipeline
 */
router.post('/execute', async (req, res) => {
  try {
    const { prompt, userId = 'anonymous_user' } = req.body;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    console.log(`[AI Orchestrator] Executing pipeline for User: ${userId} | Prompt: "${prompt.trim()}"`);

    // Run LangGraph StateGraph
    const finalState = await orchestratorGraph.invoke({
      prompt: prompt.trim(),
      userId
    });

    const agentUsed = finalState.selectedAgent || 'chat_agent';
    const response = finalState.response || 'No response generated.';
    const sources = finalState.sources || [];
    const codePreview = finalState.codePreview || '';
    const pdfReportId = finalState.pdfReportId || '';
    const pdfReportUrl = finalState.pdfReportUrl || '';
    const routerPath = finalState.routerPath || ['Supervisor Router', agentUsed, 'Output Synthesizer'];

    // Save record to MongoDB
    let savedConv = null;
    try {
      savedConv = await Conversation.create({
        userId,
        prompt: prompt.trim(),
        agentUsed,
        routerPath,
        response,
        sources,
        codePreview,
        pdfReportId,
        pdfReportUrl
      });
    } catch (dbErr) {
      console.warn('[MongoDB Conversation Save Warning]:', dbErr.message);
    }

    res.json({
      success: true,
      conversationId: savedConv ? savedConv._id : `conv_${Date.now()}`,
      agentUsed,
      routerReason: finalState.routerReason,
      routerPath,
      response,
      sources,
      codePreview,
      pdfReportUrl,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[AI Orchestrator Pipeline Error]:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error occurred while orchestrating multi-agent graph'
    });
  }
});

/**
 * GET /conversations/:userId
 * Retrieves user chat history
 */
router.get('/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const conversations = await Conversation.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30);

    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /download-pdf/:reportId
 * Serves the compiled PDF research report
 */
router.get('/download-pdf/:reportId', (req, res) => {
  const { reportId } = req.params;
  const safeId = reportId.replace(/[^a-zA-Z0-9_-]/g, '');
  const filePath = path.join(REPORTS_DIR, `${safeId}.pdf`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, error: 'Report file not found or expired' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="NexusAI_${safeId}.pdf"`);
  
  const stream = fs.createReadStream(filePath);
  stream.pipe(res);
});

module.exports = router;
