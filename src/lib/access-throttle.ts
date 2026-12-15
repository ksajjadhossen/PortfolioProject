import "server-only";
import { updatePortfolio } from "./portfolio-store";
import type { AttemptScope } from "./portfolio-store";

const limits = { admin: 10, vault: 5 };
const windowMs = 10 * 60 * 1000;

export async function reserveAttempt(scope: AttemptScope) {
  return updatePortfolio(({ accessThrottle }) => {
    const now = Date.now();
    const stored = accessThrottle[scope];
    const entry = stored && stored.resetAt > now ? stored : { attempts: 0, resetAt: now + windowMs };
    if (entry.attempts >= limits[scope]) return undefined;

    entry.attempts++;
    accessThrottle[scope] = entry;
    return entry.resetAt;
  });
}

export async function releaseAttempt(scope: AttemptScope, resetAt: number) {
  await updatePortfolio(({ accessThrottle }) => {
    const entry = accessThrottle[scope];
    if (entry && entry.resetAt === resetAt && entry.attempts > 0) entry.attempts--;
  });
}
