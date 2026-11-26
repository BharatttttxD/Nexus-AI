const { getModel } = require('../services/geminiClient');

/**
 * Supervisor Router Node
 * Analyzes the intent of the prompt and classifies which specialized agent should process it
 */
async function routePrompt(prompt) {
  const model = getModel('gemini-1.5-flash');

  // Rule-based heuristic check for immediate speed / deterministic routing
  const lower = prompt.toLowerCase();

  const isCodeIntent =
    lower.includes('code') ||
    lower.includes('html') ||
    lower.includes('javascript') ||
    lower.includes('react') ||
    lower.includes('python') ||
    lower.includes('css') ||
    lower.includes('function') ||
    lower.includes('build a') ||
    lower.includes('create a website') ||
    lower.includes('game') ||
    lower.includes('script') ||
    lower.includes('algorithm');

  const isSearchIntent =
    lower.includes('search') ||
    lower.includes('latest') ||
    lower.includes('news') ||
    lower.includes('weather') ||
    lower.includes('today') ||
    lower.includes('current') ||
    lower.includes('who is') ||
    lower.includes('price of') ||
    lower.includes('tavily');

  const isMediaIntent =
    lower.includes('pdf') ||
    lower.includes('report') ||
    lower.includes('dossier') ||
    lower.includes('research paper') ||
    lower.includes('executive brief') ||
    lower.includes('document');

  if (model) {
    try {
      const systemInstruction = `
You are the NexusAI Supervisor Agent. Your sole responsibility is to classify user prompts to the most optimal specialized worker agent.
The choices are:
- "coding_agent": For any programming, HTML/CSS/JS, frontend interactive demos, debugging, scripts, or algorithms.
- "search_agent": For current events, real-time facts, recent news, or live web search queries.
- "media_agent": For deep research reports, PDF downloads, formal analysis briefs, or document summaries.
- "chat_agent": For general conversations, brainstorming, explanations, reasoning, or chit-chat.

Respond ONLY with valid JSON in this exact structure:
{"agent": "coding_agent" | "search_agent" | "media_agent" | "chat_agent", "reason": "brief 1-sentence reason"}
`;
      const result = await model.generateContent([
        { text: systemInstruction },
        { text: `User Prompt: "${prompt}"` }
      ]);

      const responseText = result.response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (['coding_agent', 'search_agent', 'media_agent', 'chat_agent'].includes(parsed.agent)) {
          return {
            selectedAgent: parsed.agent,
            reason: parsed.reason || 'AI Classified intent'
          };
        }
      }
    } catch (err) {
      console.warn('[Supervisor Model Warning] Fallback to heuristic router:', err.message);
    }
  }

  // Heuristic Fallback
  if (isMediaIntent) {
    return { selectedAgent: 'media_agent', reason: 'Detected deep research & document generation request' };
  }
  if (isCodeIntent) {
    return { selectedAgent: 'coding_agent', reason: 'Detected software development & interactive UI request' };
  }
  if (isSearchIntent) {
    return { selectedAgent: 'search_agent', reason: 'Detected live real-time internet retrieval request' };
  }

  return { selectedAgent: 'chat_agent', reason: 'Detected conversational reasoning request' };
}

module.exports = { routePrompt };
