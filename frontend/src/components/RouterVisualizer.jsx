import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Globe2, FileText, MessageSquare, CheckCircle2, GitFork } from 'lucide-react';

const agentIcons = {
  chat_agent: MessageSquare,
  coding_agent: Code2,
  search_agent: Globe2,
  media_agent: FileText,
};

const agentNames = {
  chat_agent: 'Conversational Reasoning',
  coding_agent: 'Full-Stack Developer',
  search_agent: 'Live Web Research',
  media_agent: 'Executive Report Compiler'
};

const agentPills = {
  chat_agent: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  coding_agent: 'text-blue-700 bg-blue-50 border-blue-200',
  search_agent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  media_agent: 'text-amber-700 bg-amber-50 border-amber-200'
};

export default function RouterVisualizer({ activeAgent, isRouting, routerPath = [] }) {
  if (!isRouting && (!routerPath || routerPath.length === 0)) {
    return null;
  }

  const AgentIcon = activeAgent && agentIcons[activeAgent] ? agentIcons[activeAgent] : GitFork;
  const pillClass = (activeAgent && agentPills[activeAgent]) || 'text-indigo-700 bg-indigo-50 border-indigo-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="mb-4 p-3 rounded-xl border border-slate-200 bg-white shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Pipeline Steps */}
        <div className="flex items-center gap-2">
          {/* Step 1: Router */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium">
            <GitFork className="w-3.5 h-3.5 text-slate-500" />
            <span>Workflow Router</span>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />

          {/* Step 2: Selected Agent */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${pillClass}`}>
            <AgentIcon className="w-3.5 h-3.5" />
            <span>{agentNames[activeAgent] || activeAgent || 'Analyzing request...'}</span>
          </div>

          {routerPath.length > 2 && (
            <>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ready</span>
              </div>
            </>
          )}
        </div>

        {/* Status Text */}
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-60"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
          </span>
          <span>{isRouting ? 'Orchestrating agent workflow...' : 'Completed'}</span>
        </div>
      </div>
    </motion.div>
  );
}
