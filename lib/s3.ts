import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const BUCKET_NAME = process.env.AWS_BUCKET_NAME || '';

const s3Client = BUCKET_NAME ? new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
}) : null;

// Mock data for demo when AWS is not configured
const mockFiles = [
  { key: 'document-2024.pdf', size: 2458624, lastModified: new Date(Date.now() - 86400000), etag: '"mock-1"' },
  { key: 'presentation.pptx', size: 5242880, lastModified: new Date(Date.now() - 172800000), etag: '"mock-2"' },
  { key: 'spreadsheet.xlsx', size: 1024000, lastModified: new Date(Date.now() - 259200000), etag: '"mock-3"' },
];

export async function listFiles(prefix: string = '') {
  try {
    // If AWS is not configured, return mock data
    if (!s3Client || !BUCKET_NAME) {
      console.warn('[v0] AWS S3 not configured. Using mock data. Set AWS_BUCKET_NAME to enable real S3 storage.');
      return mockFiles.filter(f => !prefix || f.key.startsWith(prefix));
    }

    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
    });

    const response = await s3Client.send(command);
    const files = (response.Contents || []).map((item) => ({
      key: item.Key || '',
      size: item.Size || 0,
      lastModified: item.LastModified || new Date(),
      etag: item.ETag || '',
    }));

    return files;
  } catch (error) {
    console.error('Error listing files:', error);
    throw error;
  }
}

export async function getDownloadUrl(key: string, expiresIn: number = 3600) {
  try {
    if (!s3Client || !BUCKET_NAME) {
      console.warn('[v0] AWS S3 not configured. Returning mock download URL.');
      return `/mock-download/${key}`;
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('Error generating download URL:', error);
    throw error;
  }
}

export async function getUploadUrl(key: string, contentType: string, expiresIn: number = 3600) {
  try {
    if (!s3Client || !BUCKET_NAME) {
      console.warn('[v0] AWS S3 not configured. Returning mock upload URL.');
      return `/mock-upload/${key}`;
    }

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('Error generating upload URL:', error);
    throw error;
  }
}

export async function deleteFile(key: string) {
  try {
    if (!s3Client || !BUCKET_NAME) {
      console.warn('[v0] AWS S3 not configured. Mock delete successful.');
      return { success: true };
    }

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);
    return { success: true };
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

export { s3Client, BUCKET_NAME };
