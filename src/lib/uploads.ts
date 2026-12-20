import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB per photo
export const MAX_PHOTOS_PER_UPDATE = 6;

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

interface DetectedImage {
  ext: "jpg" | "png" | "webp";
  mimeType: string;
}

/**
 * Checks real file magic bytes (not just the file extension or browser MIME header)
 * so only safe JPEG, PNG, and WebP images can ever be saved to disk.
 * SVG uploads are intentionally rejected because SVGs can contain inline scripts.
 */
function detectImageSignature(buffer: Buffer): DetectedImage | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mimeType: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", mimeType: "image/png" };
  }

  // WebP: "RIFF".... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mimeType: "image/webp" };
  }

  return null;
}

export interface SavedUpload {
  url: string;
  storageName: string;
  mimeType: string;
  sizeBytes: number;
  caption: string | null;
}

/**
 * Validates and saves image files from a multipart FormData request into `uploads/`.
 */
export async function saveUploadedPhotos(files: File[]): Promise<SavedUpload[]> {
  const realFiles = files.filter((f) => f && f.size > 0);
  if (realFiles.length === 0) return [];

  if (realFiles.length > MAX_PHOTOS_PER_UPDATE) {
    throw new Error(`Please upload at most ${MAX_PHOTOS_PER_UPDATE} photos per update.`);
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const saved: SavedUpload[] = [];

  for (const file of realFiles) {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(`"${file.name}" is larger than 5 MB. Please choose a smaller image.`);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detected = detectImageSignature(buffer);

    if (!detected) {
      throw new Error(
        `"${file.name}" is not a supported image. Please upload JPG, PNG, or WebP files only.`
      );
    }

    const storageName = `${crypto.randomUUID()}.${detected.ext}`;
    const fullPath = path.join(UPLOADS_DIR, storageName);
    await fs.writeFile(fullPath, buffer);

    saved.push({
      url: `/api/uploads/${storageName}`,
      storageName,
      mimeType: detected.mimeType,
      sizeBytes: buffer.length,
      caption: file.name ? file.name.slice(0, 120) : null,
    });
  }

  return saved;
}

/**
 * Safely resolves a requested filename inside `uploads/` preventing path traversal.
 */
export function resolveSafeUploadPath(filename: string): {
  fullPath: string;
  contentType: string;
} | null {
  if (!/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
    return null;
  }

  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }

  const ext = path.extname(filename).toLowerCase();
  const contentType =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";

  return { fullPath, contentType };
}
