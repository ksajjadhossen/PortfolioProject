"use server";

import { reserveAttempt, releaseAttempt } from "@/lib/access-throttle";
import { readPortfolio } from "@/lib/portfolio-store";
import { decryptGoals, getVaultPinHash, matchesPin } from "@/lib/vault";

type UnlockResult = { error: string } | { goals: string[] } | null;

export async function unlockVault(_previous: UnlockResult, formData: FormData): Promise<UnlockResult> {
  const pin = formData.get("pin");
  if (typeof pin !== "string" || !/^[0-9]{4,12}$/.test(pin)) {
    return { error: "Enter a PIN with 4 to 12 digits." };
  }

  try {
    const attempt = await reserveAttempt("vault");
    if (!attempt) return { error: "Too many attempts. Try again in 10 minutes." };

    const pinHash = await getVaultPinHash();
    if (!(await matchesPin(pin, pinHash))) return { error: "Incorrect PIN." };
    await releaseAttempt("vault", attempt);

    const { secretVault } = await readPortfolio();
    if (secretVault?.pinHash !== pinHash) return { error: "The PIN changed. Enter the current PIN." };

    return { goals: await decryptGoals(secretVault.goals) };
  } catch {
    return { error: "The vault is temporarily unavailable." };
  }
}
