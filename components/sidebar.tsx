'use client';

import { Cloud, File, Settings, LogOut } from 'lucide-react';
import { Session } from 'next-auth';
import { signOut } from 'next-auth/react';

interface SidebarProps {
  totalSize: number;
  storageLimit: number;
  session?: Session | null;
}

export function Sidebar({ totalSize, storageLimit, session }: SidebarProps) {
  const usagePercent = (totalSize / storageLimit) * 100;
  const remainingStorage = storageLimit - totalSize;

  const formatBytes = (bytes: number): string => {
    const gb = bytes / (1024 * 1024 * 1024);
    return gb.toFixed(2) + ' GB';
  };

  return (
    <aside className="w-64 border-r border-amber-900/20 bg-gradient-to-b from-slate-950 to-slate-900 flex flex-col h-screen">
      {/* Logo Section */}
      <div className="p-6 border-b border-amber-900/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
            <Cloud className="w-6 h-6 text-slate-950" />
          </div>
          <h1 className="text-2xl font-bold text-amber-500" style={{ fontFamily: 'var(--font-sans)' }}>
            خزانة
          </h1>
        </div>
        <p className="text-xs text-slate-400">Cloud Storage</p>
      </div>

      {/* Storage Info */}
      <div className="p-6 border-b border-amber-900/20">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Storage Usage</h3>
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Used</span>
              <span>{formatBytes(totalSize)}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Available</span>
            <span>{formatBytes(remainingStorage)}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-6 space-y-2">
        <div className="px-4 py-3 rounded-lg bg-amber-900/30 border border-amber-500/50 flex items-center gap-3 cursor-pointer hover:bg-amber-900/40 transition">
          <File className="w-5 h-5 text-amber-500" />
          <span className="text-sm font-medium text-slate-200">My Files</span>
        </div>
        <div className="px-4 py-3 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-slate-800/50 transition text-slate-400 hover:text-slate-300">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-amber-900/20 space-y-3">
        {/* User Profile */}
        {session?.user && (
          <div className="px-4 py-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3">
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || 'User'}
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {session.user.name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {session.user.email}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Sign Out Button */}
        <button
          onClick={() => signOut({ redirectTo: '/login' })}
          className="w-full px-4 py-3 rounded-lg flex items-center gap-3 hover:bg-slate-800/50 transition text-slate-400 hover:text-slate-300"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
