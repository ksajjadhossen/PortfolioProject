import "server-only";
import { connection } from "next/server";
import { readPortfolio } from "./portfolio-store";
import type { PortfolioData } from "./portfolio-store";

export async function getPortfolioContent() {
  await connection();
  return getPublicPortfolio(await readPortfolio());
}

export function getPublicPortfolio(data: PortfolioData) {
  return {
    journey: data.journey.toSorted((a, b) => a.order - b.order),
    projects: data.projects.toSorted((a, b) => Number(b.featured) - Number(a.featured)),
    profile: data.profile,
  };
}
