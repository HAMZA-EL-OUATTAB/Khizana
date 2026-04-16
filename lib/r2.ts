import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const ACCOUNT_ID = process.env.CF_ACCOUNT_ID || '';
const API_TOKEN = process.env.CF_API_TOKEN || '';
const BUCKET_NAME = process.env.CF_BUCKET_NAME || '';

// Create R2 client using S3 API compatibility
const r2Client = ACCOUNT_ID && API_TOKEN && BUCKET_NAME ? new S3Client({
  region: 'auto',
  endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: API_TOKEN,
    secretAccessKey: API_TOKEN,
  },
}) : null;

// Mock data for demo when R2 is not configured
const mockFiles = [
  { key: 'document-2024.pdf', size: 2458624, lastModified: new Date(Date.now() - 86400000), etag: '"mock-1"' },
  { key: 'presentation.pptx', size: 5242880, lastModified: new Date(Date.now() - 172800000), etag: '"mock-2"' },
  { key: 'spreadsheet.xlsx', size: 1024000, lastModified: new Date(Date.now() - 259200000), etag: '"mock-3"' },
];

export async function listFiles(prefix: string = '') {
  try {
    if (!r2Client || !BUCKET_NAME) {
      console.warn('[v0] Cloudflare R2 not configured. Using mock data. Set CF_BUCKET_NAME to enable real R2 storage.');
      return mockFiles.filter(f => !prefix || f.key.startsWith(prefix));
    }

    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
    });

    const response = await r2Client.send(command);
    const files = (response.Contents || []).map((item) => ({
      key: item.Key || '',
      size: item.Size || 0,
      lastModified: item.LastModified || new Date(),
      etag: item.ETag || '',
    }));

    return files;
  } catch (error) {
    console.error('Error listing files from R2:', error);
    throw error;
  }
}

export async function getUploadUrl(key: string, contentType: string, expiresIn: number = 3600) {
  try {
    if (!r2Client || !BUCKET_NAME) {
      console.warn('[v0] Cloudflare R2 not configured. Returning mock upload URL.');
      return `/mock-upload/${key}`;
    }

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(r2Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('Error generating R2 upload URL:', error);
    throw error;
  }
}

export async function getDownloadUrl(key: string, expiresIn: number = 3600) {
  try {
    if (!r2Client || !BUCKET_NAME) {
      console.warn('[v0] Cloudflare R2 not configured. Returning mock download URL.');
      return `/mock-download/${key}`;
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const url = await getSignedUrl(r2Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('Error generating R2 download URL:', error);
    throw error;
  }
}

export async function deleteFile(key: string) {
  try {
    if (!r2Client || !BUCKET_NAME) {
      console.warn('[v0] Cloudflare R2 not configured. Mock delete successful.');
      return { success: true };
    }

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await r2Client.send(command);
    return { success: true };
  } catch (error) {
    console.error('Error deleting file from R2:', error);
    throw error;
  }
}

export async function uploadFile(key: string, body: Buffer | string, contentType: string) {
  try {
    if (!r2Client || !BUCKET_NAME) {
      console.warn('[v0] Cloudflare R2 not configured. Mock upload successful.');
      return { success: true, key };
    }

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType,
    });

    await r2Client.send(command);
    return { success: true, key };
  } catch (error) {
    console.error('Error uploading file to R2:', error);
    throw error;
  }
}
