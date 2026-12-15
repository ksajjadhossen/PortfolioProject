import "server-only";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { localDataDirectory, readLocalFile, replaceLocalFile, withLocalFileLock } from "./local-files";

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
};

const filepath = join(localDataDirectory, "inquiries.json");

export async function readInquiries(): Promise<Inquiry[]> {
  const stored = await readLocalFile(filepath);
  if (stored === null) return [];
  const inquiries: unknown = JSON.parse(stored);
  if (!Array.isArray(inquiries)) throw new Error("Invalid inquiry file.");
  return inquiries;
}

export async function saveInquiry(fields: Omit<Inquiry, "id" | "receivedAt">) {
  return withLocalFileLock(filepath, async () => {
    const inquiries = await readInquiries();
    const recent = Date.now() - 10 * 60 * 1000;
    if (inquiries.filter((item) => Date.parse(item.receivedAt) > recent).length >= 8) return false;

    inquiries.unshift({ ...fields, id: randomUUID(), receivedAt: new Date().toISOString() });
    await replaceLocalFile(filepath, `${JSON.stringify(inquiries, null, 2)}\n`);
    return true;
  });
}
