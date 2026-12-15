import "server-only";
import { createCipheriv, createDecipheriv, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { join } from "node:path";
import { promisify } from "node:util";
import { localDataDirectory, readLocalFile, replaceLocalFile, withLocalFileLock } from "./local-files";
import { readPortfolio, updatePortfolio } from "./portfolio-store";
import type { SecretVault } from "./portfolio-store";

const defaultPin = "1234";
const derivePinKey = promisify(scrypt);
const keyPattern = /^[a-f0-9]{64}$/i;
const localKeyPath = join(localDataDirectory, ".vault-key");

export async function hashPin(pin: string) {
  const salt = randomBytes(16);
  const hash = (await derivePinKey(pin, salt, 64)) as Buffer;
  return `${salt.toString("hex")}.${hash.toString("hex")}`;
}

export async function matchesPin(pin: string, stored: string) {
  const [salt, hash] = stored.split(".");
  if (!/^[a-f0-9]{32}$/.test(salt ?? "") || !/^[a-f0-9]{128}$/.test(hash ?? "")) {
    return false;
  }

  const supplied = (await derivePinKey(pin, Buffer.from(salt, "hex"), 64)) as Buffer;
  return timingSafeEqual(Buffer.from(hash, "hex"), supplied);
}

export async function getVaultPinHash() {
  const { secretVault } = await readPortfolio();
  if (secretVault) return secretVault.pinHash;

  const initial = await createDefaultVault();
  return updatePortfolio((data) => {
    data.secretVault ??= initial;
    return data.secretVault.pinHash;
  });
}

export function emptyVault(pinHash: string): SecretVault {
  return { id: "main", pinHash, goals: [], updatedAt: new Date().toISOString() };
}

export async function createDefaultVault() {
  return emptyVault(await hashPin(defaultPin));
}

export function hasVaultKey() {
  const configured = process.env.VAULT_ENCRYPTION_KEY;
  return configured ? keyPattern.test(configured) : process.env.NODE_ENV === "development";
}

async function vaultKey(createLocalKey: boolean) {
  const configured = process.env.VAULT_ENCRYPTION_KEY;
  if (!hasVaultKey()) throw new Error("VAULT_ENCRYPTION_KEY must be a 32-byte hex key.");
  if (configured) return Buffer.from(configured, "hex");

  let local = await readLocalFile(localKeyPath);
  if (local === null && createLocalKey) {
    local = await withLocalFileLock(localKeyPath, async () => {
      const existing = await readLocalFile(localKeyPath);
      if (existing !== null) return existing;

      const key = randomBytes(32).toString("hex");
      await replaceLocalFile(localKeyPath, `${key}\n`);
      return key;
    });
  }

  const key = local?.trim() ?? "";
  if (!keyPattern.test(key)) throw new Error("The local vault key is missing or invalid.");
  return Buffer.from(key, "hex");
}

export async function encryptGoals(goals: string[]) {
  if (goals.length === 0) return [];
  const key = await vaultKey(true);

  return goals.map((goal) => {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const data = Buffer.concat([cipher.update(goal, "utf8"), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
  });
}

export async function decryptGoals(value: unknown) {
  if (!Array.isArray(value)) throw new Error("Invalid vault data.");
  if (value.length === 0) return [];
  const key = await vaultKey(false);

  return value.map((goal: unknown) => {
    if (typeof goal !== "string") throw new Error("Invalid vault entry.");
    const data = Buffer.from(goal, "base64url");
    if (data.length <= 28) throw new Error("Invalid vault entry.");

    const decipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
    decipher.setAuthTag(data.subarray(12, 28));
    return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8");
  });
}
