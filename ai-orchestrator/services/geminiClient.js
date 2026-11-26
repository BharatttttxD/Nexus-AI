const { GoogleGenerativeAI } = require('@google/generative-ai');

const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();

let genAI = null;
if (GEMINI_API_KEY && !GEMINI_API_KEY.includes('your_gemini')) {
  try {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    console.log('[Gemini Client] Initialized successfully');
  } catch (err) {
    console.warn('[Gemini Client Warning]:', err.message);
  }
}

/**
 * Returns a generative model instance or null
 * @param {string} modelName
 */
function getModel(modelName = 'gemini-1.5-flash') {
  if (!genAI) return null;
  return genAI.getGenerativeModel({ model: modelName });
}

module.exports = { getModel, genAI, GEMINI_API_KEY };
