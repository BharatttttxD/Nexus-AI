import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';

export default function SourceCards({ sources = [] }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-4 pt-3.5 border-t border-slate-200">
      <div className="flex items-center gap-1.5 mb-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <Globe className="w-3.5 h-3.5 text-indigo-600" />
        <span>Referenced Web Sources ({sources.length})</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {sources.map((src, idx) => {
          let domain = '';
          try {
            domain = new URL(src.url).hostname.replace('www.', '');
          } catch (e) {
            domain = 'web.source';
          }

          return (
            <a
              key={idx}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-soft transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium text-[11px] border border-slate-200">
                    {domain}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h4 className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 line-clamp-1">
                  {src.title || 'Web Document'}
                </h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {src.snippet}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
