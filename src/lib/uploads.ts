import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const MAX_BYTES = 8 * 1024 * 1024;

/** Detect real image type from magic bytes — never trust the client's MIME type. */
function sniff(buf: Uint8Array): "jpg" | "png" | "webp" | "avif" | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  const ascii = (s: number, e: number) => String.fromCharCode(...buf.slice(s, e));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(4, 8) === "ftyp" && /avif|avis/.test(ascii(8, 12))) return "avif";
  return null;
}

export function cloudinaryEnabled() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

export async function saveImage(file: File): Promise<{ url: string } | { error: string }> {
  if (file.size > MAX_BYTES) return { error: "Image must be 8 MB or smaller." };
  const buf = new Uint8Array(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) return { error: "Only JPG, PNG, WebP or AVIF images are allowed." };

  if (cloudinaryEnabled()) {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "trainedbyradhey";
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([buf]), `upload.${ext}`);
    form.append("api_key", process.env.CLOUDINARY_API_KEY!);
    form.append("timestamp", timestamp);
    form.append("folder", folder);
    form.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    if (!res.ok) return { error: `Cloudinary upload failed (${res.status}).` };
    const data = (await res.json()) as { secure_url: string };
    // Automatic format (WebP/AVIF) + quality.
    return { url: data.secure_url.replace("/upload/", "/upload/f_auto,q_auto/") };
  }

  // Serverless hosts (Vercel) have a read-only, non-persistent filesystem.
  if (process.env.VERCEL) return { error: "Image uploads on Vercel need Cloudinary — add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET." };

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return { url: `/api/media/${name}` };
}
