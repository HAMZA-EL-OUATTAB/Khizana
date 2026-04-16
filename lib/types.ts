export interface FileItem {
  key: string;
  size: number;
  lastModified: Date;
  etag: string;
}

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
}

export type ViewMode = 'grid' | 'list';
