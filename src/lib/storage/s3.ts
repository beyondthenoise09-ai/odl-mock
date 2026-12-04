import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getEnv } from "@/lib/env";

let _s3Client: S3Client | null = null;

export function isStorageConfigured(): boolean {
  const { STORAGE_ENDPOINT, STORAGE_BUCKET, STORAGE_ACCESS_KEY_ID, STORAGE_SECRET_ACCESS_KEY } = getEnv();
  return Boolean(STORAGE_ENDPOINT && STORAGE_BUCKET && STORAGE_ACCESS_KEY_ID && STORAGE_SECRET_ACCESS_KEY);
}

export function getS3Client(): S3Client {
  if (_s3Client) return _s3Client;
  const { STORAGE_ENDPOINT, STORAGE_REGION, STORAGE_ACCESS_KEY_ID, STORAGE_SECRET_ACCESS_KEY } = getEnv();
  if (!STORAGE_ENDPOINT || !STORAGE_ACCESS_KEY_ID || !STORAGE_SECRET_ACCESS_KEY) {
    throw new Error("S3-compatible object storage environment variables are not configured");
  }
  _s3Client = new S3Client({
    region: STORAGE_REGION || "auto",
    endpoint: STORAGE_ENDPOINT,
    credentials: {
      accessKeyId: STORAGE_ACCESS_KEY_ID,
      secretAccessKey: STORAGE_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true,
  });
  return _s3Client;
}

export async function uploadObject(params: {
  key: string;
  body: Buffer;
  contentType: string;
}) {
  const { STORAGE_BUCKET } = getEnv();
  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    })
  );
}

export async function getObjectBuffer(key: string): Promise<Buffer> {
  const { STORAGE_BUCKET } = getEnv();
  const client = getS3Client();
  const res = await client.send(
    new GetObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
    })
  );
  if (!res.Body) {
    throw new Error("Empty object body from storage");
  }
  const bytes = await res.Body.transformToByteArray();
  return Buffer.from(bytes);
}

export async function getPresignedDownloadUrl(params: {
  key: string;
  fileName?: string;
  expiresInSeconds?: number;
  disposition?: "inline" | "attachment";
}): Promise<string> {
  const { STORAGE_BUCKET } = getEnv();
  const client = getS3Client();
  const disp = params.disposition || "attachment";
  const safeFileName = (params.fileName || "document.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: params.key,
      ResponseContentDisposition: `${disp}; filename="${safeFileName}"`,
    }),
    { expiresIn: params.expiresInSeconds ?? 120 }
  );
}

export async function deleteObject(key: string): Promise<void> {
  const { STORAGE_BUCKET } = getEnv();
  const client = getS3Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
    })
  );
}
