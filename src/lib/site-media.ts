import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { FormError, readText, readUrl } from "./form-validation";
import { localDataDirectory } from "./local-files";

const directory = join(localDataDirectory, "media");
const mimeTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const pngSignature = Buffer.from("89504e470d0a1a0a", "hex");

export function readSiteLink(form: FormData, name: string, label: string) {
  const value = readText(form, name, label, 2048);
  if (/^(?:\/(?!\/)|#)[^\s\\]*$/.test(value)) return value;
  return readUrl(form, name, label) ?? "";
}

export function readImageLink(form: FormData, name: string, label: string) {
  const value = readText(form, name, label, 2048);
  if (/^\/(?!\/)[^\s\\]*$/.test(value)) return value;
  return readUrl(form, name, label) ?? "";
}

async function prepareImage(file: File) {
  if (file.size > 2_000_000) throw new FormError("Each image must be 2 MB or smaller.");
  const bytes = Buffer.from(await file.arrayBuffer());
  let extension: keyof typeof mimeTypes;
  if (bytes.subarray(0, 8).equals(pngSignature)) extension = "png";
  else if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) extension = "jpg";
  else if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") extension = "webp";
  else throw new FormError("Upload a PNG, JPEG, or WebP image.");

  return { bytes, name: `${randomUUID()}.${extension}` };
}

export async function withSiteImages<T>(form: FormData, fields: string[], save: (images: Record<string, string>) => Promise<T>) {
  const images: Record<string, string> = {};
  const created: string[] = [];

  try {
    for (const field of fields) {
      const file = form.get(`${field}Upload`);
      if (!(file instanceof File) || file.size === 0) continue;
      const image = await prepareImage(file);
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const path = join(directory, image.name);
      await writeFile(path, image.bytes, { flag: "wx", mode: 0o600 });
      created.push(path);
      images[field] = `/media/${image.name}`;
    }
    return await save(images);
  } catch (error) {
    await Promise.allSettled(created.map((path) => unlink(path)));
    throw error;
  }
}

export async function loadSiteImage(file: string) {
  const matched = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp)$/.exec(file);
  if (!matched) return null;
  try {
    const bytes = await readFile(join(directory, file));
    return { bytes: new Uint8Array(bytes), mime: mimeTypes[matched[1] as keyof typeof mimeTypes] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
