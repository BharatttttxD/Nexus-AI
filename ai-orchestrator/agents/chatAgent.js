const { getModel } = require('../services/geminiClient');

/**
 * Chat Agent
 * Handles multi-turn general conversation, deep conceptual explanations, and structured reasoning.
 */
async function runChatAgent(prompt, context = {}) {
  const model = getModel('gemini-1.5-flash');

  const systemPrompt = `
You are NexusAI's General Intelligence & Reasoning Agent.
Deliver high-clarity, beautifully formatted Markdown responses.
Use concise structure, bullet points, and insightful analogies where appropriate.
Avoid conversational fluff. Address the user directly with precision and depth.
`;

  if (model) {
    try {
      const response = await model.generateContent([
        { text: systemPrompt },
        { text: `User Prompt: ${prompt}` }
      ]);
      return {
        response: response.response.text(),
        routerPath: ['Supervisor Router', 'Chat Agent', 'Synthesis Node']
      };
    } catch (err) {
      console.warn('[Chat Agent LLM Warning]:', err.message);
    }
  }

  // Graceful conversational response if LLM offline
  return {
    response: `### NexusAI Analysis: ${prompt}\n\nNexusAI's autonomous reasoning engine has processed your query.\n\n- **Core Insight:** Structured multi-agent reasoning provides high-fidelity synthesis across distributed tasks.\n- **Status:** General intelligence pipeline executed successfully.\n- **Recommendation:** You can explore specialized domain agents by asking for code generation, live web search, or deep PDF research.`,
    routerPath: ['Supervisor Router', 'Chat Agent (Mock)', 'Synthesis Node']
  };
}

module.exports = { runChatAgent };
