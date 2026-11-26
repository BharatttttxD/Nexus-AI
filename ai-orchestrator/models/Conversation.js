const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true
    },
    prompt: {
      type: String,
      required: true
    },
    agentUsed: {
      type: String,
      required: true
    },
    routerPath: {
      type: [String],
      default: []
    },
    response: {
      type: String,
      required: true
    },
    sources: [
      {
        title: String,
        url: String,
        snippet: String
      }
    ],
    codePreview: {
      type: String,
      default: ''
    },
    pdfReportId: {
      type: String,
      default: ''
    },
    pdfReportUrl: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Conversation', ConversationSchema);
