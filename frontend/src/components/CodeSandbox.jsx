import React, { useState } from 'react';
import { Play, Code2, Copy, Check, RotateCw, ExternalLink } from 'lucide-react';

export default function CodeSandbox({ codePreview }) {
  const [activeTab, setActiveTab] = useState('preview');
  const [copied, setCopied] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!codePreview) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(codePreview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-soft">
      {/* Top Header / Tab Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 bg-slate-50/80">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'preview'
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-indigo-600 fill-indigo-100" />
            <span>Interactive Preview</span>
          </button>

          <button
            onClick={() => setActiveTab('source')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'source'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Source Code</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {activeTab === 'preview' && (
            <button
              onClick={handleRefresh}
              title="Refresh Preview"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 shadow-sm transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy code'}</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="relative">
        {activeTab === 'preview' ? (
          <div className="w-full bg-slate-50 min-h-[340px] flex flex-col p-2">
            <iframe
              key={refreshKey}
              srcDoc={codePreview}
              title="Interactive Component Preview"
              sandbox="allow-scripts"
              className="w-full h-[360px] border border-slate-200 rounded-lg bg-white shadow-inner"
            />
          </div>
        ) : (
          <div className="p-4 bg-slate-900 font-mono text-xs overflow-x-auto max-h-[360px] text-slate-100">
            <pre>
              <code>{codePreview}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
