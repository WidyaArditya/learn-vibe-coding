// Saves uploaded images/music to ./uploads. Swap this file for S3/R2 later.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

export const UPLOAD_DIR = join(process.cwd(), "uploads");

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
};
const AUDIO_TYPES: Record<string, string> = {
  "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a",
  "audio/aac": "aac", "audio/ogg": "ogg",
};

const MAX_IMAGE = 2 * 1024 * 1024; // admin JS compresses to ~300–600 KB before upload
const MAX_AUDIO = 10 * 1024 * 1024;

export async function saveUpload(file: File): Promise<{ url: string } | { error: string }> {
  const imgExt = IMAGE_TYPES[file.type];
  const audExt = AUDIO_TYPES[file.type];
  const ext = imgExt ?? audExt;
  if (!ext) return { error: "Format file tidak didukung (gunakan JPG/PNG/WEBP atau MP3)." };
  if (imgExt && file.size > MAX_IMAGE) return { error: "Ukuran gambar maksimal 2 MB." };
  if (audExt && file.size > MAX_AUDIO) return { error: "Ukuran musik maksimal 10 MB." };

  const sub = new Date().toISOString().slice(0, 7); // YYYY-MM
  await mkdir(join(UPLOAD_DIR, sub), { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await Bun.write(join(UPLOAD_DIR, sub, name), file);
  return { url: `/uploads/${sub}/${name}` };
}
