'use client';

import { Grid3x3, List } from 'lucide-react';

interface ViewToggleProps {
  viewMode: 'grid' | 'list';
  onViewChange: (mode: 'grid' | 'list') => void;
}

export function ViewToggle({ viewMode, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex gap-2 bg-slate-800 border border-amber-900/30 rounded-lg p-1">
      <button
        onClick={() => onViewChange('grid')}
        className={`p-2 rounded-md transition ${
          viewMode === 'grid'
            ? 'bg-amber-500/20 text-amber-500 border border-amber-500/50'
            : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700'
        }`}
        aria-label="Grid view"
      >
        <Grid3x3 className="w-5 h-5" />
      </button>
      <button
        onClick={() => onViewChange('list')}
        className={`p-2 rounded-md transition ${
          viewMode === 'list'
            ? 'bg-amber-500/20 text-amber-500 border border-amber-500/50'
            : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700'
        }`}
        aria-label="List view"
      >
        <List className="w-5 h-5" />
      </button>
    </div>
  );
}
