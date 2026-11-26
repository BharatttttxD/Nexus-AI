import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Sparkles, Code2, Globe2, FileText, MessageSquare, AlertCircle } from 'lucide-react';
import ChatMessage from './ChatMessage';
import RouterVisualizer from './RouterVisualizer';

const quickPrompts = [
  {
    icon: Code2,
    specialist: 'Developer',
    title: 'Interactive Stopwatch Component',
    prompt: 'Build a sleek interactive stopwatch component in HTML, CSS, and JavaScript with start, pause, and lap buttons.'
  },
  {
    icon: Globe2,
    specialist: 'Live Web',
    title: 'Industry AI Benchmarks',
    prompt: 'Search the web for the latest developments in multi-agent AI frameworks and summarize key industry benchmarks.'
  },
  {
    icon: FileText,
    specialist: 'Reports',
    title: 'Microservices Architecture Dossier',
    prompt: 'Generate an executive research dossier on microservices vs monolith architecture and compile a downloadable PDF report.'
  },
  {
    icon: MessageSquare,
    specialist: 'Reasoning',
    title: 'Cyclical State Graphs vs DAGs',
    prompt: 'Explain how cyclical state graphs like LangGraph differ from traditional directed acyclic pipelines in multi-agent workflows.'
  }
];

export default function ChatArea({
  messages = [],
  loading,
  activeAgent,
  routerPath,
  onSendMessage,
  user,
  onOpenUpgrade
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    if (user?.plan === 'free' && (user?.creditsRemaining ?? 0) <= 0) {
      onOpenUpgrade();
      return;
    }

    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleQuickPromptClick = (promptText) => {
    if (loading) return;
    if (user?.plan === 'free' && (user?.creditsRemaining ?? 0) <= 0) {
      onOpenUpgrade();
      return;
    }
    onSendMessage(promptText);
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-[#F8FAFC] overflow-hidden relative font-sans">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="max-w-3xl mx-auto px-4 py-16 text-center flex flex-col items-center justify-center min-h-[75vh]">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-5 shadow-soft">
              <Sparkles className="w-6 h-6 text-indigo-600" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2.5">
              What would you like to build or explore?
            </h1>
            <p className="text-sm text-slate-500 max-w-lg mb-8 leading-relaxed">
              Nexus automatically routes your query to the right specialist: interactive code sandbox, live web search, executive PDF reports, or deep reasoning.
            </p>

            {/* Quick Suggestion Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl text-left">
              {quickPrompts.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleQuickPromptClick(item.prompt)}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-card transition-all duration-200 group text-left"
                  >
                    <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold text-slate-800 group-hover:text-indigo-600">
                      <div className="p-1.5 rounded-lg bg-slate-50 text-indigo-600 group-hover:bg-indigo-50">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {item.prompt}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="pb-6 pt-2">
            {messages.map((msg, index) => (
              <ChatMessage key={index} message={msg} />
            ))}

            {/* Real-time Workflow Routing Pill */}
            {loading && (
              <div className="py-3 px-4 md:px-8 max-w-4xl mx-auto">
                <RouterVisualizer
                  activeAgent={activeAgent}
                  isRouting={true}
                  routerPath={routerPath}
                />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Bar & Governed Controls */}
      <div className="p-4 md:px-8 bg-white/80 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto">
          {/* Credit Alert if exhausted */}
          {user?.plan === 'free' && (user?.creditsRemaining ?? 0) <= 0 && (
            <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>You have used all 50 free credits.</span>
              </div>
              <button
                onClick={onOpenUpgrade}
                className="font-bold underline text-amber-900 hover:text-amber-950"
              >
                Upgrade to Pro for Unlimited Runs
              </button>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="relative flex items-center rounded-2xl border border-slate-300 bg-white shadow-soft focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything... (e.g. 'Build an interactive stopwatch', 'Search latest AI news', 'Generate PDF dossier on Cloud Security')"
              rows={1}
              disabled={loading}
              className="w-full py-3.5 pl-4 pr-12 rounded-2xl bg-transparent text-sm text-slate-800 placeholder-slate-400 resize-none focus:outline-none disabled:opacity-50 font-sans"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-2 p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium transition-all shadow-sm"
              title="Submit prompt"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </form>

          {/* Footer Subtext */}
          <div className="mt-2 text-center text-[11px] text-slate-400">
            Nexus coordinates specialized multi-agent workflows with real-time browser sandbox previews.
          </div>
        </div>
      </div>
    </div>
  );
}
