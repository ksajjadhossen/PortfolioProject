"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { releaseAttempt, reserveAttempt } from "@/lib/access-throttle";
import { clearAdminSession, getAdminSecret, hasAdminSession, matchesAdminSecret, setAdminSession } from "@/lib/admin-session";
import { FormError, readList, readText, readUrl } from "@/lib/form-validation";
import { updatePortfolio } from "@/lib/portfolio-store";
import type { Project } from "@/lib/portfolio-store";
import { notes as defaultNotes } from "@/lib/engineering-notes";
import { coverTones } from "@/lib/site-content";
import { readImageLink, readSiteLink, withSiteImages } from "@/lib/site-media";
import { defaultServices, editableHomeSections, homeSections, serviceIcons, siteGroups } from "@/lib/site-settings";
import type { Highlight, Service, SiteField, SiteGroup } from "@/lib/site-settings";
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

  if (publicContent) revalidatePath("/", "layout");
  else revalidatePath("/admin");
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
    const submittedTone = readText(form, "tone", "Cover tone", 20);
    const tone = coverTones.find((choice) => choice === submittedTone);
    if (submittedTone && !tone) throw new FormError("Choose a cover tone.");
    const data: Project = {
      id: id ?? randomUUID(),
      title: readText(form, "title", "Title", 160, true),
      orderNumber: readText(form, "orderNumber", "Order number", 20),
      status: readText(form, "status", "Status", 60),
      category: readText(form, "category", "Category", 100),
      year: readText(form, "year", "Year", 12),
      description: readText(form, "description", "Description", 5000, true),
      liveUrl: readUrl(form, "liveUrl", "Live URL"),
      githubUrl: readUrl(form, "githubUrl", "GitHub URL"),
      techStack: readList(form, "techStack", "Tech stack"),
      featured: form.get("featured") === "on",
      ...(form.has("image") ? { image: readImageLink(form, "image", "Project cover") } : {}),
      ...(tone ? { tone } : {}),
      ...(form.has("highlights") ? { highlights: readText(form, "highlights", "Project highlights", 3000).split(/\r?\n/).map((line) => line.trim()).filter(Boolean) } : {}),
    };

    await withSiteImages(form, ["image"], (images) => updatePortfolio(({ projects }) => {
      const previous = id ? projects[recordIndex(projects, id)] : undefined;
      saveRecord(projects, { ...previous, ...data, ...images }, id);
    }));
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

function readSiteField(form: FormData, name: string, field: SiteField) {
  if (field.kind === "image") return readImageLink(form, name, field.label);
  if (field.kind === "link") return readSiteLink(form, name, field.label);
  if (field.kind === "url") return readUrl(form, name, field.label) ?? "";

  const value = readText(form, name, field.label, field.max ?? 160, !field.optional);
  if (value && field.kind === "email" && !/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value)) throw new FormError("Enter a valid public email address.");
  if (value && field.kind === "phone" && !/^\+?[0-9(). -]+$/.test(value)) throw new FormError("Enter a valid public phone number.");
  if (field.kind === "select" && !field.options?.includes(value)) throw new FormError(`Choose a valid ${field.label.toLowerCase()}.`);
  return value;
}

export async function saveSiteGroup(group: SiteGroup, _previous: AdminResult, form: FormData) {
  return mutate(async () => {
    if (!Object.hasOwn(siteGroups, group)) throw new FormError("Unknown settings group.");
    const fields: Record<string, SiteField> = siteGroups[group].fields;
    const entries = Object.entries(fields).filter(([name]) => group !== "identity" || name !== "portrait" || form.has(name) || form.has("portraitUpload"));
    const settings = Object.fromEntries(entries.map(([name, field]) => [name, readSiteField(form, name, field)]));
    const imageFields = entries.filter(([, field]) => field.kind === "image").map(([name]) => name);

    await withSiteImages(form, imageFields, (images) => updatePortfolio((data) => {
      data.site = { ...data.site, [group]: { ...data.site?.[group], ...settings, ...images } };
    }));
  }, "Website settings saved.", true);
}

export async function savePortrait(_previous: AdminResult, form: FormData) {
  return mutate(() => withSiteImages(form, ["portrait"], (images) => {
    if (!images.portrait && !form.has("portrait")) throw new FormError("Choose a portrait or enter its image path.");
    const portrait = images.portrait ?? readImageLink(form, "portrait", "Portrait image");
    return updatePortfolio((data) => {
      data.site = { ...data.site, identity: { ...data.site?.identity, portrait } };
    });
  }), "Portfolio portrait saved.", true);
}

export async function saveHomeDisplay(_previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const order = editableHomeSections.filter((section) => form.get(section) === "on").map((section) => {
      const rank = Number(readText(form, `${section}Rank`, `${homeSections[section]} position`, 2, true));
      if (!Number.isInteger(rank) || rank < 1 || rank > editableHomeSections.length) throw new FormError(`Choose a section position from 1 to ${editableHomeSections.length}.`);
      return { section, rank };
    });
    const highlights: Highlight[] = [0, 1, 2, 3].flatMap((index) => {
      const value = readText(form, `highlightValue${index}`, "Highlight value", 60);
      if (!value) return [];
      const label = readText(form, `highlightLabel${index}`, "Highlight label", 75, true);
      const detail = readText(form, `highlightDetail${index}`, "Highlight caption", 120);
      return [{ value, label, detail }];
    });

    await updatePortfolio((data) => {
      data.homeOrder = order.sort((a, b) => a.rank - b.rank).map(({ section }) => section);
      data.highlights = highlights;
    });
  }, "Homepage layout saved.", true);
}

export async function saveService(id: string | null, _previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const icon = serviceIcons.find((option) => option === form.get("icon"));
    if (!icon) throw new FormError("Choose a service icon.");
    const item: Service = {
      id: id ?? randomUUID(),
      category: readText(form, "category", "Capability category", 40),
      title: readText(form, "title", "Service title", 100, true),
      titleAccent: readText(form, "titleAccent", "Title accent", 100),
      detail: readText(form, "detail", "Service description", 600, true),
      icon,
      capabilities: readText(form, "capabilities", "Service capabilities", 1600).split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
      tools: readList(form, "tools", "Service technologies"),
    };
    await updatePortfolio((data) => saveRecord(data.services ??= structuredClone(defaultServices), item, id));
  }, "Service saved.", true);
}

export async function deleteService(id: string, _previous: AdminResult, _form: FormData) {
  return mutate(() => updatePortfolio((data) => {
    const services = data.services ??= structuredClone(defaultServices);
    services.splice(recordIndex(services, id), 1);
  }), "Service deleted.", true);
}

export async function saveNote(previousSlug: string | null, _previous: AdminResult, form: FormData) {
  return mutate(async () => {
    const slug = readText(form, "slug", "Page slug", 100, true);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new FormError("Use lowercase letters, numbers, and hyphens for the page slug.");
    const body = readText(form, "body", "Article", 16000, true).replace(/\r\n/g, "\n");
    const sections = body.split(/(?=^# )/m).map((block) => {
      if (!block.startsWith("# ")) return { heading: "", text: block.trim() };
      const [heading, ...text] = block.split("\n");
      return { heading: heading.slice(2).trim(), text: text.join("\n").trim() };
    });
    if (sections.some(({ heading, text }) => heading.length > 160 || !text)) throw new FormError("Provide text for each article section and keep headings under 161 characters.");
    const publishedAt = readText(form, "publishedAt", "Published date", 10);
    if (publishedAt && (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) || Number.isNaN(Date.parse(`${publishedAt}T00:00:00Z`)))) {
      throw new FormError("Enter a valid publication date.");
    }
    const readMinutesValue = readText(form, "readMinutes", "Read time", 3);
    const readMinutes = readMinutesValue ? Number(readMinutesValue) : undefined;
    if (readMinutes !== undefined && (!Number.isInteger(readMinutes) || readMinutes < 1 || readMinutes > 120)) throw new FormError("Read time must be between 1 and 120 minutes.");
    const tags = [...new Set(readText(form, "tags", "Tags", 400).split(",").map((tag) => tag.trim().replace(/^#+/, "")).filter(Boolean))];
    if (tags.some((tag) => tag.length > 40)) throw new FormError("Keep each tag under 41 characters.");
    const note = {
      slug,
      title: readText(form, "title", "Note title", 150, true),
      topic: readText(form, "topic", "Topic", 80, true),
      description: readText(form, "description", "Summary", 500, true),
      publishedAt: publishedAt || undefined,
      readMinutes,
      tags,
      sections,
    };
    await updatePortfolio((data) => {
      const notes = data.notes ??= structuredClone(defaultNotes);
      if (notes.some((item) => item.slug === slug && item.slug !== previousSlug)) throw new FormError("A note already uses that page slug.");
      if (previousSlug === null) notes.push(note);
      else {
        const index = notes.findIndex((item) => item.slug === previousSlug);
        if (index < 0) throw new FormError("This note no longer exists.");
        notes[index] = note;
      }
    });
  }, "Note saved.", true);
}

export async function deleteNote(slug: string, _previous: AdminResult, _form: FormData) {
  return mutate(() => updatePortfolio((data) => {
    const notes = data.notes ??= structuredClone(defaultNotes);
    const index = notes.findIndex((item) => item.slug === slug);
    if (index < 0) throw new FormError("This note no longer exists.");
    notes.splice(index, 1);
  }), "Note deleted.", true);
}
