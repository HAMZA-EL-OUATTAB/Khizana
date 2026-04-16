'use client';

import { useEffect, useState, useCallback } from 'react';
import { FileItem as FileItemType, ViewMode } from '@/lib/types';
import { FileCard } from './file-card';
import { SearchBar } from './search-bar';
import { ViewToggle } from './view-toggle';
import { UploadModal } from './upload-modal';
import { EmptyState } from './empty-state';
import { Sidebar } from './sidebar';
import { Upload } from 'lucide-react';
import { calculateTotalSize } from '@/lib/file-utils';
import { useSession } from 'next-auth/react';
import { Session } from 'next-auth';

const DEFAULT_STORAGE_LIMIT = 10 * 1024 * 1024 * 1024; // 10 GB default

export function FileManager() {
  const { data: session } = useSession();
  const [files, setFiles] = useState<FileItemType[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<FileItemType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storageLimit, setStorageLimit] = useState(DEFAULT_STORAGE_LIMIT);
  const [storageUsed, setStorageUsed] = useState(0);

  // Fetch files on mount
  useEffect(() => {
    fetchFiles();
  }, []);

  // Filter files based on search query
  useEffect(() => {
    const filtered = files.filter((file) => {
      const fileName = file.key.split('-').slice(1).join('-').toLowerCase();
      return fileName.includes(searchQuery.toLowerCase());
    });
    setFilteredFiles(filtered);
  }, [searchQuery, files]);

  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/files/list');
      if (!response.ok) throw new Error('Failed to fetch files');

      const data = await response.json();
      const filesWithDates = data.files.map((file: FileItemType) => ({
        ...file,
        lastModified: new Date(file.lastModified),
      }));
      setFiles(filesWithDates);

      // Calculate total storage used
      const totalUsed = filesWithDates.reduce((sum: number, file: FileItemType) => sum + (file.size || 0), 0);
      setStorageUsed(totalUsed);

      // Set storage limit from session if available
      if (session?.user && (session.user as any).storage_quota_gb) {
        setStorageLimit((session.user as any).storage_quota_gb * 1024 * 1024 * 1024);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error fetching files:', err);
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  const handleUpload = useCallback(
    async (filesToUpload: File[]) => {
      setIsLoading(true);
      setError(null);
      try {
        for (const file of filesToUpload) {
          // Check storage quota before uploading
          if (storageUsed + file.size > storageLimit) {
            throw new Error('File exceeds available storage quota');
          }

          // Get upload URL from API
          const urlResponse = await fetch('/api/files/upload-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              contentType: file.type,
              fileSize: file.size,
            }),
          });

          if (!urlResponse.ok) throw new Error('Failed to get upload URL');
          const { uploadUrl, key } = await urlResponse.json();

          // Upload file to R2
          const uploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            body: file,
            headers: { 'Content-Type': file.type },
          });

          if (!uploadResponse.ok) throw new Error('Failed to upload file');

          // Add file to state
          setFiles((prevFiles) => [
            ...prevFiles,
            {
              key,
              name: file.name,
              size: file.size,
              lastModified: new Date(),
              mimeType: file.type,
            },
          ]);

          setStorageUsed((prev) => prev + file.size);
        }

        await fetchFiles();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Upload failed';
        setError(errorMessage);
        console.error('Error uploading files:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [storageUsed, storageLimit, fetchFiles]
  );

  const handleDownload = useCallback(async (key: string) => {
    setError(null);
    try {
      // For mock mode, just show a message
      const fileName = key.split('-').slice(2).join('-');
      alert(`Download initiated for: ${fileName}\n\nIn production with AWS S3 configured, this would download the actual file.`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Download failed';
      setError(errorMessage);
      console.error('Error downloading file:', err);
    }
  }, []);

  const handleDelete = useCallback(
    async (key: string) => {
      if (!confirm('Are you sure you want to delete this file?')) return;

      setError(null);
      try {
        const fileToDelete = files.find((f) => f.key === key);
        if (!fileToDelete) throw new Error('File not found');

        const response = await fetch('/api/files/delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileId: key }),
        });

        if (!response.ok) throw new Error('Failed to delete file');

        // Remove from state
        setFiles((prevFiles) => prevFiles.filter((file) => file.key !== key));
        setStorageUsed((prev) => Math.max(0, prev - (fileToDelete.size || 0)));
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Delete failed';
        setError(errorMessage);
        console.error('Error deleting file:', err);
      }
    },
    [files]
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200">
      {/* Sidebar */}
      <Sidebar totalSize={storageUsed} storageLimit={storageLimit} session={session} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b border-amber-900/20 bg-gradient-to-r from-slate-900 to-slate-950 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h1 className="text-3xl font-bold text-amber-500">My Files</h1>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                disabled={isLoading}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium hover:from-amber-600 hover:to-amber-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                Upload
              </button>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <SearchBar onSearch={setSearchQuery} />
              </div>
              <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-6">
            {error && (
              <div className="mb-4 p-4 rounded-lg bg-red-900/30 border border-red-500/50 text-red-200">
                {error}
              </div>
            )}

            {filteredFiles.length === 0 ? (
              <EmptyState
                title={searchQuery ? 'No files found' : 'No files yet'}
                description={
                  searchQuery
                    ? `Try a different search term`
                    : `Upload your first file to get started`
                }
                onUploadClick={!searchQuery ? () => setIsUploadModalOpen(true) : undefined}
              />
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                    : 'space-y-2'
                }
              >
                {filteredFiles.map((file) => (
                  <FileCard
                    key={file.key}
                    file={file}
                    onDownload={handleDownload}
                    onDelete={handleDelete}
                    viewMode={viewMode}
                    isLoading={isLoading}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUpload}
        isLoading={isLoading}
      />
    </div>
  );
}
