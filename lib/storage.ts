import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export type StoredImage = {
  imageUrl: string;
  imageKey: string;
};

function assertImageFile(file: File) {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, or GIF images are allowed");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 5MB or smaller");
  }
}

function storageConfigured() {
  return Boolean(
    process.env.AWS_ENDPOINT_URL_S3 &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY,
  );
}

function getBucket() {
  return process.env.NEON_STORAGE_BUCKET?.trim() || "products";
}

/** Neon Object Storage is S3-compatible; path-style addressing is required. */
function getS3Client() {
  if (!storageConfigured()) {
    throw new Error(
      "Neon storage is not configured. Set AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY (and optional NEON_STORAGE_BUCKET), or paste an image URL instead.",
    );
  }

  return new S3Client({
    region: process.env.AWS_REGION || "us-east-2",
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
    forcePathStyle: true,
  });
}

function publicObjectUrl(key: string) {
  // Serve through the app so private Neon buckets still render in the browser.
  return `/api/media/${key}`;
}

/** Upload product image to Neon Object Storage (`public_read` bucket recommended). */
export async function uploadProductImage(file: File): Promise<StoredImage> {
  assertImageFile(file);

  const key = `products/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
  const client = getS3Client();

  await client.send(
    new PutObjectCommand({
      Bucket: getBucket(),
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return {
    imageUrl: publicObjectUrl(key),
    imageKey: key,
  };
}

export async function readStoredImage(key: string) {
  const client = getS3Client();
  return client.send(
    new GetObjectCommand({
      Bucket: getBucket(),
      Key: key,
    }),
  );
}

export async function deleteStoredImage(imageKey: string | null | undefined) {
  if (!imageKey) return;
  if (!storageConfigured()) {
    console.warn("[storage] skip delete — Neon storage env not set", imageKey);
    return;
  }
  try {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: getBucket(),
        Key: imageKey,
      }),
    );
  } catch (error) {
    console.error("[storage] delete failed", imageKey, error);
  }
}
