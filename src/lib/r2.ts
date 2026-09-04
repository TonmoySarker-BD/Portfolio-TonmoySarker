import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';

const accountId = process.env.R2_ACCOUNT_ID!;
const accessKeyId = process.env.R2_ACCESS_KEY_ID!;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!;
const bucketName = process.env.R2_BUCKET_NAME!;
const publicUrl = process.env.R2_PUBLIC_URL!;

export const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

export async function uploadToR2(file: Buffer, key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: file,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return `${publicUrl}/${key}`;
}

export async function deleteFromR2(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  await s3Client.send(command);
}

export function getPublicUrl(key: string) {
  return `${publicUrl}/${key}`;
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
      url: `${publicUrl}/${obj.Key}`,
      size: obj.Size ?? 0,
      lastModified: obj.LastModified ?? new Date(),
      folder: folderName,
      filename: parts.slice(1).join('/'),
    });
  }

  // Newest first
  return objects.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());
}
