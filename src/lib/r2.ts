import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand,
} from '@aws-sdk/client-s3';

const accountId = process.env.R2_ACCOUNT_ID!;
const accessKeyId = process.env.R2_ACCESS_KEY_ID!;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!;
const bucketName = process.env.R2_BUCKET_NAME!;
const publicUrl = process.env.R2_PUBLIC_URL!;

function normalizePublicUrl(url: string): string {
  return url.replace(/\/+$/, '');
}

function normalizeKey(key: string): string {
  return key.replace(/^\/+/, '');
}

export function extractR2Key(urlOrKey: string): string {
  const trimmed = urlOrKey.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    const base = normalizePublicUrl(publicUrl || '');
    if (base && trimmed.startsWith(`${base}/`)) {
      const rawKey = trimmed.slice(base.length + 1);
      try {
        return decodeURIComponent(rawKey);
      } catch {
        return rawKey;
      }
    }

    try {
      const parsed = new URL(trimmed);
      const pathname = parsed.pathname.replace(/^\/+/, '');
      try {
        return decodeURIComponent(pathname);
      } catch {
        return pathname;
      }
    } catch {
      return normalizeKey(trimmed);
    }
  }

  return normalizeKey(trimmed);
}

export const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

export async function uploadToR2(file: Buffer, key: string, contentType: string) {
  const cleanKey = normalizeKey(key);
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: cleanKey,
    Body: file,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return `${normalizePublicUrl(publicUrl)}/${cleanKey}`;
}

export async function deleteFromR2(keyOrUrl: string) {
  const key = extractR2Key(keyOrUrl);
  if (!key) return;

  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  await s3Client.send(command);
}

export async function getFromR2(keyOrUrl: string): Promise<{
  body: Uint8Array;
  contentType: string;
  contentLength: number;
}> {
  const key = extractR2Key(keyOrUrl);
  if (!key) {
    throw new Error('Invalid R2 object key');
  }

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  const response = await s3Client.send(command);
  if (!response.Body) {
    throw new Error('Empty object body from R2');
  }

  const body = await response.Body.transformToByteArray();
  return {
    body,
    contentType: response.ContentType || 'application/octet-stream',
    contentLength: response.ContentLength ?? body.byteLength,
  };
}

export function getPublicUrl(key: string) {
  return `${normalizePublicUrl(publicUrl)}/${normalizeKey(key)}`;
}

export interface R2Object {
  key: string;
  url: string;
  size: number;
  lastModified: Date;
  folder: 'photos' | 'files';
  filename: string;
}

export async function listFromR2(folder?: 'photos' | 'files'): Promise<R2Object[]> {
  const prefix = folder ? `${folder}/` : undefined;

  const command = new ListObjectsV2Command({
    Bucket: bucketName,
    Prefix: prefix,
    MaxKeys: 1000,
  });

  const response = await s3Client.send(command);
  const objects: R2Object[] = [];

  for (const obj of response.Contents ?? []) {
    if (!obj.Key || obj.Key.endsWith('/')) continue; // skip folder placeholders

    const parts = obj.Key.split('/');
    const folderName = parts[0] as 'photos' | 'files';
    if (folderName !== 'photos' && folderName !== 'files') continue; // only our two folders

    objects.push({
      key: obj.Key,
      url: `${normalizePublicUrl(publicUrl)}/${normalizeKey(obj.Key)}`,
      size: obj.Size ?? 0,
      lastModified: obj.LastModified ?? new Date(),
      folder: folderName,
      filename: parts.slice(1).join('/'),
    });
  }

  // Newest first
  return objects.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());
}
