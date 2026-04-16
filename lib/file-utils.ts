export interface FileItem {
  key: string;
  size: number;
  lastModified: Date;
  etag: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function getFileNameFromKey(key: string): string {
  const parts = key.split('-');
  if (parts.length > 1) {
    // Remove timestamp prefix
    return parts.slice(1).join('-');
  }
  return key;
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length > 1) {
    return parts[parts.length - 1].toLowerCase();
  }
  return '';
}

export function getFileIcon(extension: string): string {
  const ext = extension.toLowerCase();

  const iconMap: Record<string, string> = {
    // Documents
    pdf: '📄',
    doc: '📄',
    docx: '📄',
    txt: '📝',
    rtf: '📝',

    // Spreadsheets
    xls: '📊',
    xlsx: '📊',
    csv: '📊',

    // Images
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🖼️',
    svg: '🖼️',
    bmp: '🖼️',
    webp: '🖼️',

    // Videos
    mp4: '🎥',
    avi: '🎥',
    mov: '🎥',
    mkv: '🎥',
    flv: '🎥',
    wmv: '🎥',

    // Audio
    mp3: '🎵',
    wav: '🎵',
    flac: '🎵',
    aac: '🎵',
    m4a: '🎵',
    wma: '🎵',

    // Archives
    zip: '🗜️',
    rar: '🗜️',
    '7z': '🗜️',
    tar: '🗜️',
    gz: '🗜️',

    // Code
    js: '💻',
    ts: '💻',
    tsx: '💻',
    jsx: '💻',
    py: '💻',
    java: '💻',
    cpp: '💻',
    c: '💻',
    html: '💻',
    css: '💻',
    json: '💻',
    xml: '💻',
    sql: '💻',
    sh: '💻',
    bash: '💻',
  };

  return iconMap[ext] || '📎';
}

export function calculateTotalSize(files: FileItem[]): number {
  return files.reduce((total, file) => total + file.size, 0);
}
