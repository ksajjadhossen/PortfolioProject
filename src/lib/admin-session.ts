import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "portfolio-admin";
const cookiePath = "/admin";
const maxAge = 8 * 60 * 60;

export function getAdminSecret() {
  return process.env.ADMIN_SECRET || (process.env.NODE_ENV === "development" ? "admin123" : undefined);
}

function sign(expiry: string, secret: string) {
  return createHmac("sha256", secret).update(`portfolio-admin:${expiry}`).digest("hex");
}

export function matchesAdminSecret(password: string, secret: string) {
  const expected = createHash("sha256").update(secret).digest();
  const supplied = createHash("sha256").update(password).digest();
  return timingSafeEqual(expected, supplied);
}

export async function hasAdminSession() {
  const secret = getAdminSecret();
  if (!secret) return false;

  const token = (await cookies()).get(cookieName)?.value ?? "";
  const match = /^(\d{13})\.([a-f0-9]{64})$/.exec(token);
  if (!match || Number(match[1]) <= Date.now()) return false;

  const expected = Buffer.from(sign(match[1], secret), "hex");
  return timingSafeEqual(expected, Buffer.from(match[2], "hex"));
}

export async function setAdminSession(secret: string) {
  const expiry = String(Date.now() + maxAge * 1000);
  (await cookies()).set(cookieName, `${expiry}.${sign(expiry, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: cookiePath,
    maxAge,
  });
}

export async function clearAdminSession() {
  (await cookies()).set(cookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: cookiePath,
    maxAge: 0,
  });
}
