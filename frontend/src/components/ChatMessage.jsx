import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Code2, Globe2, FileText, MessageSquare, Download, Compass } from 'lucide-react';
import CodeSandbox from './CodeSandbox';
import SourceCards from './SourceCards';

const agentConfigs = {
  chat_agent: {
    label: 'Reasoning Specialist',
    icon: MessageSquare,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  coding_agent: {
    label: 'Developer Specialist',
    icon: Code2,
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  search_agent: {
    label: 'Web Intelligence Specialist',
    icon: Globe2,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  media_agent: {
    label: 'Research Report Specialist',
    icon: FileText,
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200'
  }
};

export default function ChatMessage({ message }) {
  const isUser = message.sender === 'user';
  const agentMeta = agentConfigs[message.agentUsed] || agentConfigs.chat_agent;
  const AgentIcon = agentMeta.icon;

  const handleDownloadPdf = () => {
    if (!message.pdfReportUrl) return;
    if (message.pdfReportUrl.startsWith('data:application/pdf')) {
      const link = document.createElement('a');
      link.href = message.pdfReportUrl;
      link.download = `NexusAI_Report_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    const downloadUrl = message.pdfReportUrl.startsWith('http')
      ? message.pdfReportUrl
      : `${import.meta.env.VITE_API_GATEWAY_URL || ''}${message.pdfReportUrl}`;
    window.open(downloadUrl, '_blank');
  };

  return (
    <div className={`py-5 px-4 md:px-8 ${isUser ? 'bg-transparent' : 'bg-transparent'}`}>
      <div className="max-w-4xl mx-auto flex items-start gap-3.5">
        {/* Avatar */}
        <div className="shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-white shadow-sm">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Compass className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Container */}
        <div className="flex-1 min-w-0">
          {/* Header Metadata */}
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold text-slate-800">
              {isUser ? 'You' : 'Nexus Assistant'}
            </span>

            {!isUser && (
              <>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${agentMeta.badgeClass}`}>
                  <AgentIcon className="w-3 h-3" />
                  <span>{agentMeta.label}</span>
                </span>

                {message.routerPath && message.routerPath.length > 0 && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
                    • {message.routerPath.join(' → ')}
                  </span>
                )}
              </>
            )}
          </div>

          {/* Main Bubble / Content Card */}
          <div className={`rounded-2xl p-4 sm:p-5 ${isUser ? 'bg-slate-100/90 text-slate-900 border border-slate-200/80 shadow-soft' : 'bg-white text-slate-800 border border-slate-200 shadow-soft'}`}>
            <div className="prose prose-slate prose-sm max-w-none text-slate-800 leading-relaxed break-words font-sans">
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline ? (
                      <div className="relative my-3 rounded-xl border border-slate-700 bg-slate-900 overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between px-3.5 py-1.5 border-b border-slate-800 bg-slate-950 text-[11px] text-slate-400 font-mono">
                          <span>{match ? match[1] : 'code'}</span>
                        </div>
                        <pre className="p-3.5 text-xs font-mono overflow-x-auto text-emerald-300">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      </div>
                    ) : (
                      <code className="px-1.5 py-0.5 rounded-md bg-slate-100 text-indigo-700 font-mono text-xs font-medium border border-slate-200" {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {message.text}
              </ReactMarkdown>
            </div>

            {/* Interactive Output: Live Sandbox Preview */}
            {message.codePreview && (
              <CodeSandbox codePreview={message.codePreview} />
            )}

            {/* Interactive Output: Cited Web Sources */}
            {message.sources && message.sources.length > 0 && (
              <SourceCards sources={message.sources} />
            )}

            {/* Interactive Output: Download PDF Report Card */}
            {message.pdfReportUrl && (
              <div className="mt-4 p-4 rounded-xl border border-amber-200 bg-amber-50/70 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-700" />
                    <span>Executive Research Dossier (PDF Document)</span>
                  </h4>
                  <p className="text-xs text-amber-800/80 mt-0.5">
                    Structured with executive brief, thematic sections, and formatted typography.
                  </p>
                </div>

                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF Document</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
