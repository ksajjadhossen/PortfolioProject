import "server-only";
import { connection } from "next/server";
import { readPortfolio } from "./portfolio-store";
import type { PortfolioData } from "./portfolio-store";
import { notes as defaultNotes } from "./engineering-notes";
import { defaultHighlights, defaultHomeOrder, defaultServices, settingsFor } from "./site-settings";

export async function getPortfolioContent() {
  await connection();
  return getPublicPortfolio(await readPortfolio());
}

export function getPublicPortfolio(data: PortfolioData) {
  return {
    journey: data.journey.toSorted((a, b) => a.order - b.order),
    projects: data.projects.toSorted((a, b) => Number(b.featured) - Number(a.featured)),
    profile: data.profile,
    site: settingsFor(data.site),
    homeOrder: data.homeOrder ?? defaultHomeOrder,
    highlights: data.highlights ?? defaultHighlights(data.projects.length),
    services: data.services ?? defaultServices,
    notes: data.notes ?? defaultNotes,
  };
}
