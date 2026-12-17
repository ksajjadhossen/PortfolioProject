import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import lockfile from "proper-lockfile";

const configuredDataDirectory = process.env.PORTFOLIO_DATA_DIR?.trim();
export const localDataDirectory = configuredDataDirectory
  ? resolve(/* turbopackIgnore: true */ configuredDataDirectory)
  : join(process.cwd(), "data");

export async function readLocalFile(path: string) {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function replaceLocalFile(path: string, content: string) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, content, { flag: "wx", mode: 0o600, flush: true });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function withLocalFileLock<T>(path: string, work: () => Promise<T>) {
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const release = await lockfile.lock(path, {
    realpath: false,
    retries: { retries: 12, factor: 1.5, minTimeout: 25, maxTimeout: 500 },
  });

  try {
    return await work();
  } finally {
    await release();
  }
}
