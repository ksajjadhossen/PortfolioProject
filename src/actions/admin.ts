"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { releaseAttempt, reserveAttempt } from "@/lib/access-throttle";
import { clearAdminSession, getAdminSecret, hasAdminSession, matchesAdminSecret, setAdminSession } from "@/lib/admin-session";
import { FormError, readList, readText, readUrl } from "@/lib/form-validation";
import { updatePortfolio } from "@/lib/portfolio-store";
import { createDefaultVault, decryptGoals, emptyVault, encryptGoals, hasVaultKey, hashPin } from "@/lib/vault";

export type AdminResult = { ok: boolean; message: string } | null;

export async function signIn(_previous: AdminResult, form: FormData): Promise<AdminResult> {
  const secret = getAdminSecret();
  if (!secret) return { ok: false, message: "Admin setup is incomplete." };

  const password = form.get("password");
  if (typeof password !== "string" || password.length === 0 || password.length > 1024) {
    return { ok: false, message: "Enter the admin password." };
  }

  try {
    const attempt = await reserveAttempt("admin");
    if (!attempt) return { ok: false, message: "Too many attempts. Try again in 10 minutes." };
    if (!matchesAdminSecret(password, secret)) return { ok: false, message: "Incorrect password." };

    await releaseAttempt("admin", attempt);
    await setAdminSession(secret);
  } catch {
    return { ok: false, message: "Sign-in is temporarily unavailable." };
  }

  redirect("/admin");
}

export async function signOut() {
  await clearAdminSession();
  redirect("/admin");
}

async function mutate(work: () => Promise<unknown>, message: string, publicContent = false): Promise<AdminResult> {
  if (!(await hasAdminSession())) return { ok: false, message: "Sign in again to make changes." };

  try {
    await work();
  } catch (error) {
    return { ok: false, message: error instanceof FormError ? error.message : "The change could not be saved. Refresh and try again." };
  }

  revalidatePath("/admin");
  if (publicContent) revalidatePath("/");
  return { ok: true, message };
}

function recordIndex(records: { id: string }[], id: string) {
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) throw new FormError("This entry no longer exists.");
  return index;
}

function saveRecord<T extends { id: string }>(records: T[], record: T, id: string | null) {
  if (id === null) records.push(record);
  else records[recordIndex(records, id)] = record;
}

export async function saveJourney(id: string | null, _previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const order = readText(form, "order", "Order", 6, true);
    if (!/^[0-9]+$/.test(order)) throw new FormError("Order must be a whole number from 0 to 999999.");

    const data = {
      id: id ?? randomUUID(),
      title: readText(form, "title", "Title", 160, true),
      organization: readText(form, "organization", "Organization", 160, true),
      period: readText(form, "period", "Period", 100, true),
      summary: readText(form, "summary", "Summary", 1000, true),
      details: readText(form, "details", "Details", 5000) || null,
      credentialId: readText(form, "credentialId", "Credential ID", 200) || null,
      verifyUrl: readUrl(form, "verifyUrl", "Verification URL"),
      tags: readList(form, "tags", "Tags"),
      order: Number(order),
    };

    await updatePortfolio(({ journey }) => saveRecord(journey, data, id));
  }, id ? "Milestone saved." : "Milestone added.", true);
}

export async function deleteJourney(id: string, _previous: AdminResult, _form: FormData) {
  return mutate(() => updatePortfolio(({ journey }) => journey.splice(recordIndex(journey, id), 1)), "Milestone deleted.", true);
}

export async function saveProject(id: string | null, _previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const data = {
      id: id ?? randomUUID(),
      title: readText(form, "title", "Title", 160, true),
      category: readText(form, "category", "Category", 100, true),
      description: readText(form, "description", "Description", 5000, true),
      liveUrl: readUrl(form, "liveUrl", "Live URL"),
      githubUrl: readUrl(form, "githubUrl", "GitHub URL"),
      techStack: readList(form, "techStack", "Tech stack"),
      featured: form.get("featured") === "on",
    };

    await updatePortfolio(({ projects }) => saveRecord(projects, data, id));
  }, id ? "Project saved." : "Project added.", true);
}

export async function deleteProject(id: string, _previous: AdminResult, _form: FormData) {
  return mutate(() => updatePortfolio(({ projects }) => projects.splice(recordIndex(projects, id), 1)), "Project deleted.", true);
}

export async function saveProfile(_previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const data = {
      headline: readText(form, "headline", "Headline", 160, true),
      statusBadge: readText(form, "statusBadge", "Status badge", 100, true),
      resumeUrl: readUrl(form, "resumeUrl", "Resume URL"),
    };
    await updatePortfolio((content) => {
      content.profile = { ...content.profile, ...data };
    });
  }, "Profile saved.", true);
}

export async function saveGoals(_previous: AdminResult, form: FormData) {
  return mutate(async () => {
    if (!hasVaultKey()) throw new FormError("Set VAULT_ENCRYPTION_KEY before saving goals.");

    const goals = readText(form, "goals", "Future goals", 9030).split(/\r?\n/).map((goal) => goal.trim()).filter(Boolean);
    if (goals.length > 30 || goals.some((goal) => goal.length > 300)) {
      throw new FormError("Enter up to 30 goals of 300 characters each.");
    }

    await updatePortfolio(async (content) => {
      const vault = content.secretVault ?? await createDefaultVault();
      await decryptGoals(vault.goals);
      content.secretVault = { ...vault, goals: await encryptGoals(goals), updatedAt: new Date().toISOString() };
    });
  }, "Future goals saved.");
}

export async function saveVaultPin(_previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const pin = form.get("newPin");
    if (typeof pin !== "string" || !/^[0-9]{4,12}$/.test(pin)) {
      throw new FormError("Use 4 to 12 digits for the PIN.");
    }
    if (pin !== form.get("confirmPin")) throw new FormError("The PINs do not match.");

    const pinHash = await hashPin(pin);
    await updatePortfolio((content) => {
      const vault = content.secretVault ?? emptyVault(pinHash);
      content.secretVault = { ...vault, pinHash, updatedAt: new Date().toISOString() };
    });
  }, "Vault PIN changed.");
}
