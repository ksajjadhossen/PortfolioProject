import Link from "next/link";
import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import FutureVault from "@/components/FutureVault";
import { EngineeringPhilosophy } from "@/components/site/EngineeringPhilosophy";
import { ContactSection, JourneySection, PortfolioHero, Services, SkillsSection } from "@/components/site/HomeSections";
import { FeaturedProjects } from "@/components/site/FeaturedProjects";
import { NoteList } from "@/components/site/NoteList";
import { ProjectShowcase } from "@/components/site/ProjectShowcase";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

export default async function Home() {
  const { journey, projects, profile, site, homeOrder, highlights, services, notes } = await getPortfolioContent();
  const headings = site.sections;
  const sections = {
    work: <>
      <ProjectShowcase projects={projects} heading={headings.workHeading} archiveLabel={headings.workLink} />
      <FeaturedProjects projects={projects} headings={headings} />
    </>,
    services: <>
      <Services services={services} site={site} />
      <SkillsSection headings={headings} />
      <EngineeringPhilosophy />
    </>,
    journey: <JourneySection entries={journey} headings={headings} />,
    notes: <section id="Blogs" className="site-notes-band site-section" aria-labelledby="notes-heading">
        <div className="site-container">
          <div className="site-section-head">
            <h2 id="notes-heading" className="site-heading">{headings.notesHeading}</h2>
            <Link href="/notes" className="site-text-link">{headings.notesLink} <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <NoteList notes={notes.slice(0, 2)} />
        </div>
      </section>,
    vault: <div className="site-vault-area"><FutureVault heading={headings.vaultHeading} intro={headings.vaultIntro} button={headings.vaultButton} /></div>,
    contact: <ContactSection site={site} />,
  };

  return (
    <SiteFrame site={site} order={homeOrder}>
      <PortfolioHero profile={profile} site={site} highlights={highlights} order={homeOrder} />
      {homeOrder.map((section) => <Fragment key={section}>{sections[section]}</Fragment>)}
    </SiteFrame>
  );
}
