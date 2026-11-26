import React from 'react';
import {
  Plus,
  Crown,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Compass,
  Code2,
  Globe2,
  FileCheck2,
  MessageSquare,
  Clock,
  Sparkles,
  Zap
} from 'lucide-react';

export default function Sidebar({
  isOpen,
  onToggle,
  user,
  onNewChat,
  conversations = [],
  onSelectConversation,
  onOpenUpgrade,
  onLogout
}) {
  const isPro = user?.plan === 'pro';

  return (
    <aside
      className={`relative h-screen flex flex-col justify-between border-r border-slate-200 bg-white transition-all duration-300 z-30 shadow-sm ${
        isOpen ? 'w-72' : 'w-16'
      }`}
    >
      {/* Collapse/Expand Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full border border-slate-200 bg-white text-slate-500 flex items-center justify-center hover:bg-slate-50 hover:text-slate-800 transition-colors shadow-sm z-40"
      >
        {isOpen ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>

      {/* Top Section */}
      <div className="p-4 flex flex-col gap-4 overflow-hidden">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white font-semibold shrink-0 shadow-md shadow-indigo-100">
            <Compass className="w-5 h-5 text-white" />
          </div>

          {isOpen && (
            <div className="flex flex-col">
              <span className="font-bold text-base text-slate-900 tracking-tight">
                Nexus<span className="text-indigo-600">.</span>
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Multi-Agent Workspace
              </span>
            </div>
          )}
        </div>

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className={`flex items-center gap-2 py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition-all shadow-sm ${
            !isOpen && 'justify-center px-0'
          }`}
          title="New Session"
        >
          <Plus className="w-4 h-4 shrink-0" />
          {isOpen && <span>New Session</span>}
        </button>

        {/* Available Specialists */}
        {isOpen && (
          <div className="mt-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Integrated Specialists
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { name: 'Reasoning', icon: MessageSquare, color: 'text-indigo-700 bg-indigo-50/70 border-indigo-100' },
                { name: 'Developer', icon: Code2, color: 'text-blue-700 bg-blue-50/70 border-blue-100' },
                { name: 'Live Web', icon: Globe2, color: 'text-emerald-700 bg-emerald-50/70 border-emerald-100' },
                { name: 'Reports', icon: FileCheck2, color: 'text-amber-700 bg-amber-50/70 border-amber-100' }
              ].map((agent, i) => {
                const Icon = agent.icon;
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${agent.color}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{agent.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Session History List */}
        {isOpen && (
          <div className="mt-2 flex-1 overflow-y-auto max-h-[38vh]">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Recent Sessions
            </span>

            {conversations.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center bg-slate-50/50">
                <Clock className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                <p className="text-xs text-slate-500">No previous sessions</p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations.map((c) => (
                  <button
                    key={c._id}
                    onClick={() => onSelectConversation(c)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 text-xs text-slate-700 hover:text-slate-900 transition-colors block group"
                    title={c.prompt}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="font-medium capitalize text-slate-500 group-hover:text-slate-700">
                        {c.agentUsed ? c.agentUsed.replace('_agent', '') : 'Session'}
                      </span>
                      <span>
                        {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div className="truncate text-slate-700 font-medium group-hover:text-slate-900 text-xs">
                      {c.prompt}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom User & Plan Section */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        {isOpen && (
          <div className="mb-3 p-3 rounded-xl border border-slate-200 bg-white shadow-soft">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Plan Status
              </span>
              {isPro ? (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-semibold">
                  <Crown className="w-3 h-3 text-indigo-600" />
                  Pro Member
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                  Free Tier
                </span>
              )}
            </div>

            {/* Credit Counter */}
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="text-slate-500">Credits available:</span>
              <span className="font-semibold text-slate-800">
                {isPro ? 'Unlimited' : `${user?.creditsRemaining ?? 50} runs`}
              </span>
            </div>

            {!isPro && (
              <button
                onClick={onOpenUpgrade}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-sm"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Upgrade to Pro</span>
              </button>
            )}
          </div>
        )}

        {/* User Profile Bar */}
        <div className={`flex items-center ${isOpen ? 'justify-between' : 'justify-center'} gap-2`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'User'}`}
              alt={user?.name || 'User'}
              className="w-8 h-8 rounded-full border border-slate-200 bg-white shrink-0"
            />
            {isOpen && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{user?.name || 'Explorer'}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email || 'guest@nexus.dev'}</p>
              </div>
            )}
          </div>

          {isOpen && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
