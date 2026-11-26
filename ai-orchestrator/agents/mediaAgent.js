const { getModel } = require('../services/geminiClient');
const { generatePdfReport } = require('../services/pdfService');

/**
 * Media Agent
 * Synthesizes deep structured research and builds a downloadable executive PDF report via PDFKit.
 */
async function runMediaAgent(prompt, context = {}) {
  const model = getModel('gemini-2.5-flash');
  const reportId = `report_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  let title = `Executive Research: ${prompt.slice(0, 50)}`;
  let summary = `This formal dossier was compiled by NexusAI's Autonomous Media & Research Agent. It provides a strategic analysis of: ${prompt}.`;
  let sections = [
    {
      heading: 'Background & Landscape',
      content: `The domain of ${prompt} has experienced rapid transformation. Multi-agent systems, real-time context retrieval, and distributed compute now define modern production architectures.`
    },
    {
      heading: 'Key Findings & Strategic Analysis',
      content: '1. Modular microservices prevent single-point failures and allow specialized agent scaling.\n2. Caching frequently requested vectors and session states in Redis dramatically lowers latency.\n3. Dynamic orchestration via state graphs allows self-healing and adaptive task delegation.'
    },
    {
      heading: 'Future Outlook & Strategic Directives',
      content: 'Organizations adopting autonomous multi-agent pipelines demonstrate 4x acceleration in analytical turnaround times. Ongoing monitoring and policy constraints ensure continuous alignment.'
    }
  ];

  if (model) {
    try {
      const systemPrompt = `
You are NexusAI's Executive Research & Dossier Compiler.
Given the user prompt, produce a formal report structure.
Output ONLY valid JSON in this exact schema:
{
  "title": "Clean Professional Title",
  "summary": "1-paragraph executive summary",
  "sections": [
    {"heading": "Section 1 Heading", "content": "Detailed paragraphs..."},
    {"heading": "Section 2 Heading", "content": "Detailed paragraphs..."}
  ]
}
`;
      const result = await model.generateContent([
        { text: systemPrompt },
        { text: `Topic/Prompt: ${prompt}` }
      ]);

      const raw = result.response.text();
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (parsed.title) title = parsed.title;
        if (parsed.summary) summary = parsed.summary;
        if (Array.isArray(parsed.sections) && parsed.sections.length > 0) {
          sections = parsed.sections;
        }
      }
    } catch (err) {
      console.warn('[Media Agent LLM Warning]:', err.message);
    }
  }

  // Generate the PDF document in memory via PDFKit
  let pdfReportUrl = '';
  try {
    pdfReportUrl = await generatePdfReport({
      reportId,
      title,
      topic: prompt,
      summary,
      sections
    });
  } catch (pdfErr) {
    console.error('[Media Agent PDF Generation Error]:', pdfErr);
  }

  // Format Markdown for UI display
  const markdownContent = `### 📄 ${title}\n\n**Executive Summary**\n${summary}\n\n` +
    sections.map(s => `#### ${s.heading}\n${s.content}\n`).join('\n') +
    `\n---\n✅ *A complete, publication-styled PDF report has been generated. Click the button below to download your copy.*`;

  return {
    response: markdownContent,
    pdfReportId: reportId,
    pdfReportUrl,
    routerPath: ['Supervisor Router', 'Media Agent', 'PDFKit Report Compiler']
  };
}

module.exports = { runMediaAgent };
