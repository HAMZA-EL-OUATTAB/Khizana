'use client';

import { Cloud, Upload } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  onUploadClick?: () => void;
}

export function EmptyState({ 
  title = 'No files yet', 
  description = 'Upload your first file to get started', 
  onUploadClick 
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-lg bg-amber-500/20 flex items-center justify-center mb-4">
        <Cloud className="w-8 h-8 text-amber-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-2">{title}</h3>
      <p className="text-sm text-slate-400 mb-6 max-w-xs">{description}</p>
      {onUploadClick && (
        <button
          onClick={onUploadClick}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium hover:from-amber-600 hover:to-amber-700 transition flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Upload Files
        </button>
      )}
    </div>
  );
}
