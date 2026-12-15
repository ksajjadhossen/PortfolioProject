import "server-only";
import { join } from "node:path";
import { localDataDirectory, readLocalFile, replaceLocalFile, withLocalFileLock } from "./local-files";
import { defaultJourney, defaultProfile, defaultProjects } from "./portfolio-defaults.mjs";
import type { EngineeringNote } from "./engineering-notes";
import type { Highlight, HomeSection, Service, SiteOverrides } from "./site-settings";

export type Journey = {
  id: string;
  title: string;
  organization: string;
  period: string;
  summary: string;
  details: string | null;
  credentialId: string | null;
  verifyUrl: string | null;
  tags: string[];
  order: number;
};

export type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  liveUrl: string | null;
  githubUrl: string | null;
  techStack: string[];
  featured: boolean;
  image?: string;
  tone?: "lavender" | "peach" | "mint";
  highlights?: string[];
};

export type Profile = {
  id: string;
  headline: string;
  statusBadge: string;
  resumeUrl: string | null;
};

export type SecretVault = {
  id: string;
  pinHash: string;
  goals: string[];
  updatedAt: string;
};

export type AttemptScope = "admin" | "vault";

export type PortfolioData = {
  journey: Journey[];
  projects: Project[];
  profile: Profile;
  secretVault: SecretVault | null;
  accessThrottle: Partial<Record<AttemptScope, { attempts: number; resetAt: number }>>;
  site?: SiteOverrides;
  homeOrder?: HomeSection[];
  highlights?: Highlight[];
  services?: Service[];
  notes?: EngineeringNote[];
};

const path = join(localDataDirectory, "portfolio.json");

function initialData(): PortfolioData {
  return {
    journey: defaultJourney.map((entry) => ({ details: null, credentialId: null, verifyUrl: null, ...entry })),
    projects: defaultProjects.map((project) => ({ ...project })),
    profile: { ...defaultProfile },
    secretVault: null,
    accessThrottle: {},
  };
}

async function readStoredPortfolio(): Promise<PortfolioData | null> {
  const raw = await readLocalFile(path);
  if (raw === null) return null;

  const data = JSON.parse(raw.replace(/^\uFEFF/, "")) as PortfolioData;
  if (!Array.isArray(data?.journey) || !Array.isArray(data.projects) || !data.profile || !data.accessThrottle ||
      (data.secretVault !== null && (typeof data.secretVault?.pinHash !== "string" || !Array.isArray(data.secretVault.goals)))) {
    throw new Error("Invalid data/portfolio.json format.");
  }
  return data;
}

function serializePortfolio(data: PortfolioData) {
  return `${JSON.stringify(data, null, 2)}\n`;
}

export async function readPortfolio() {
  const stored = await readStoredPortfolio();
  if (stored) return stored;

  return withLocalFileLock(path, async () => {
    const current = await readStoredPortfolio();
    if (current) return current;

    const data = initialData();
    await replaceLocalFile(path, serializePortfolio(data));
    return data;
  });
}

export async function updatePortfolio<T>(update: (data: PortfolioData) => T | Promise<T>) {
  return withLocalFileLock(path, async () => {
    const stored = await readStoredPortfolio();
    const before = stored && serializePortfolio(stored);
    const data = stored ?? initialData();
    const result = await update(data);
    const after = serializePortfolio(data);
    if (after !== before) await replaceLocalFile(path, after);
    return result;
  });
}
