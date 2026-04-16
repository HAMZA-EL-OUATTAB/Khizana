'use client';

import { FileItem as FileItemType } from '@/lib/types';
import { formatFileSize, formatDate, getFileNameFromKey, getFileIcon, getFileExtension } from '@/lib/file-utils';
import { Download, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface FileCardProps {
  file: FileItemType;
  onDownload: (key: string) => void;
  onDelete: (key: string) => void;
  viewMode: 'grid' | 'list';
  isLoading?: boolean;
}

export function FileCard({ file, onDownload, onDelete, viewMode, isLoading }: FileCardProps) {
  const [showActions, setShowActions] = useState(false);
  const fileName = getFileNameFromKey(file.key);
  const extension = getFileExtension(fileName);
  const icon = getFileIcon(extension);

  if (viewMode === 'list') {
    return (
      <div
        className="px-4 py-3 rounded-lg border border-amber-900/20 hover:border-amber-500/50 hover:bg-slate-900/50 transition flex items-center justify-between group cursor-pointer"
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <span className="text-2xl">{icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{fileName}</p>
            <p className="text-xs text-slate-400">
              {formatFileSize(file.size)} • {formatDate(file.lastModified)}
            </p>
          </div>
        </div>
        {showActions && (
          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={() => onDownload(file.key)}
              disabled={isLoading}
              className="p-2 rounded-lg hover:bg-amber-900/30 transition text-amber-500 hover:text-amber-400 disabled:opacity-50"
              aria-label="Download file"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(file.key)}
              disabled={isLoading}
              className="p-2 rounded-lg hover:bg-red-900/30 transition text-red-500 hover:text-red-400 disabled:opacity-50"
              aria-label="Delete file"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="p-4 rounded-lg border border-amber-900/20 hover:border-amber-500/50 hover:bg-slate-900/50 transition flex flex-col items-center text-center gap-3 group cursor-pointer"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="text-5xl">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200 truncate">{fileName}</p>
        <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
        <p className="text-xs text-slate-500">{formatDate(file.lastModified)}</p>
      </div>
      {showActions && (
        <div className="flex items-center gap-2 w-full">
          <button
            onClick={() => onDownload(file.key)}
            disabled={isLoading}
            className="flex-1 px-2 py-2 rounded-lg hover:bg-amber-900/30 transition text-amber-500 hover:text-amber-400 disabled:opacity-50 flex items-center justify-center gap-1"
            aria-label="Download file"
          >
            <Download className="w-3 h-3" />
            <span className="text-xs">Download</span>
          </button>
          <button
            onClick={() => onDelete(file.key)}
            disabled={isLoading}
            className="flex-1 px-2 py-2 rounded-lg hover:bg-red-900/30 transition text-red-500 hover:text-red-400 disabled:opacity-50 flex items-center justify-center gap-1"
            aria-label="Delete file"
          >
            <Trash2 className="w-3 h-3" />
            <span className="text-xs">Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
