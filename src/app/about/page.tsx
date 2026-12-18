import type { Metadata } from "next";
import { JourneySection } from "@/components/site/HomeSections";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getPortfolioContent();
  return { title: site.sections.journeyHeading, description: site.sections.aboutBio };
}

export default async function AboutPage() {
  const { journey, site, homeOrder } = await getPortfolioContent();
  return (
    <SiteFrame site={site} order={homeOrder}>
      <JourneySection entries={journey} headings={site.sections} standalone />
    </SiteFrame>
  );
}
