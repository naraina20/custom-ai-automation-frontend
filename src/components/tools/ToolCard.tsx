'use client';

import React from 'react';
import { CustomTool, UserToolDeployment } from '@/lib/types';
import { Edit2 } from 'lucide-react';
import { ToolCardServer } from './ToolCardServer';

interface ToolCardProps {
  tool: CustomTool;
  userDeployments?: UserToolDeployment[];
  onEdit?: (tool: CustomTool) => void;
}

export function ToolCard({ tool, userDeployments = [], onEdit }: ToolCardProps) {
  const editButton = onEdit ? (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onEdit(tool);
      }}
      title="Edit Tool Name & Add Inputs"
      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700/60 transition-colors"
    >
      <Edit2 className="w-3.5 h-3.5" />
    </button>
  ) : undefined;

  return (
    <ToolCardServer
      tool={tool}
      userDeployments={userDeployments}
      editAction={editButton}
    />
  );
}
