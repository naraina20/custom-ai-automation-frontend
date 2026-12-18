'use client';

import React from 'react';
import { Mail } from 'lucide-react';

interface CompletionEmailToggleProps {
  enabled: boolean;
  onToggle: () => void;
  description?: string;
}

export function CompletionEmailToggle({
  enabled,
  onToggle,
  description = 'Send a confirmation email to you when any task or webhook run is completed by this deployed tool.',
}: CompletionEmailToggleProps) {
  return (
    <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 pr-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400" />
              <span>Completion Email Notification</span>
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                enabled
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-bold'
                  : 'bg-slate-800 text-slate-400 border-slate-700 font-medium'
              }`}
            >
              {enabled ? 'ENABLED' : 'DISABLED'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{description}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={onToggle}
          className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            enabled ? 'bg-indigo-500' : 'bg-slate-800 border-slate-700'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
