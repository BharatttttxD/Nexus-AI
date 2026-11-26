const { StateGraph, END } = require('@langchain/langgraph');
const { routePrompt } = require('../agents/supervisor');
const { runChatAgent } = require('../agents/chatAgent');
const { runCodingAgent } = require('../agents/codingAgent');
const { runSearchAgent } = require('../agents/searchAgent');
const { runMediaAgent } = require('../agents/mediaAgent');

/**
 * State annotation / channels definition for the Multi-Agent Graph
 */
const graphStateChannels = {
  prompt: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  userId: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  selectedAgent: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => 'chat_agent'
  },
  routerReason: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  response: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  sources: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => []
  },
  codePreview: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  pdfReportId: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  pdfReportUrl: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => ''
  },
  routerPath: {
    value: (x, y) => (y !== undefined ? y : x),
    default: () => []
  }
};

/**
 * Node: Supervisor
 */
async function supervisorNode(state) {
  console.log(`[LangGraph Supervisor] Inspecting prompt: "${state.prompt.slice(0, 45)}..."`);
  const route = await routePrompt(state.prompt);
  console.log(`[LangGraph Supervisor] Routed to: ${route.selectedAgent} (${route.reason})`);

  return {
    selectedAgent: route.selectedAgent,
    routerReason: route.reason
  };
}

/**
 * Node: Coding Agent
 */
async function codingNode(state) {
  const result = await runCodingAgent(state.prompt);
  return {
    response: result.response,
    codePreview: result.codePreview,
    routerPath: result.routerPath
  };
}

/**
 * Node: Search Agent
 */
async function searchNode(state) {
  const result = await runSearchAgent(state.prompt);
  return {
    response: result.response,
    sources: result.sources,
    routerPath: result.routerPath
  };
}

/**
 * Node: Media Agent
 */
async function mediaNode(state) {
  const result = await runMediaAgent(state.prompt);
  return {
    response: result.response,
    pdfReportId: result.pdfReportId,
    pdfReportUrl: result.pdfReportUrl,
    routerPath: result.routerPath
  };
}

/**
 * Node: Chat Agent
 */
async function chatNode(state) {
  const result = await runChatAgent(state.prompt);
  return {
    response: result.response,
    routerPath: result.routerPath
  };
}

// Router edge condition
function routeCondition(state) {
  switch (state.selectedAgent) {
    case 'coding_agent':
      return 'coding_agent';
    case 'search_agent':
      return 'search_agent';
    case 'media_agent':
      return 'media_agent';
    case 'chat_agent':
    default:
      return 'chat_agent';
  }
}

/**
 * Construct and compile the LangGraph StateGraph
 */
function buildOrchestratorGraph() {
  const workflow = new StateGraph({
    channels: graphStateChannels
  });

  // 1. Add Nodes
  workflow.addNode('supervisor', supervisorNode);
  workflow.addNode('coding_agent', codingNode);
  workflow.addNode('search_agent', searchNode);
  workflow.addNode('media_agent', mediaNode);
  workflow.addNode('chat_agent', chatNode);

  // 2. Set Entry Point
  workflow.setEntryPoint('supervisor');

  // 3. Add Conditional Routing from Supervisor to Specialized Agents
  workflow.addConditionalEdges('supervisor', routeCondition, {
    coding_agent: 'coding_agent',
    search_agent: 'search_agent',
    media_agent: 'media_agent',
    chat_agent: 'chat_agent'
  });

  // 4. Connect Agents to END
  workflow.addEdge('coding_agent', END);
  workflow.addEdge('search_agent', END);
  workflow.addEdge('media_agent', END);
  workflow.addEdge('chat_agent', END);

  return workflow.compile();
}

const orchestratorGraph = buildOrchestratorGraph();

module.exports = {
  orchestratorGraph,
  buildOrchestratorGraph
};
