import type { Metadata } from "next";
import { AboutIntro, AboutProjectsCallout, AboutServices } from "@/components/site/AboutPageContent";
import { EngineeringPhilosophy } from "@/components/site/EngineeringPhilosophy";
import { JourneySection } from "@/components/site/HomeSections";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getPortfolioContent();
  return { title: site.sections.journeyHeading, description: site.sections.aboutBio };
}

export default async function AboutPage() {
  const { journey, profile, site, homeOrder, services } = await getPortfolioContent();
  return (
    <SiteFrame site={site} profile={profile} order={homeOrder}>
      <div className="site-about-page">
        <AboutIntro site={site} profile={profile} journey={journey} />
        <AboutServices services={services} site={site} />
        <EngineeringPhilosophy variant="about" />
        <JourneySection entries={journey} headings={site.sections} standalone />
        <AboutProjectsCallout />
      </div>
    </SiteFrame>
  );
}
