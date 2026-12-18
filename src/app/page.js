import Link from "next/link";
import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import FutureVault from "@/components/FutureVault";
import { EngineeringPhilosophy } from "@/components/site/EngineeringPhilosophy";
import { ContactSection, PortfolioHero, Services, SkillsSection } from "@/components/site/HomeSections";
import { FeaturedProjects } from "@/components/site/FeaturedProjects";
import { NoteList } from "@/components/site/NoteList";
import { ProjectShowcase } from "@/components/site/ProjectShowcase";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

export default async function Home() {
  const { projects, profile, site, homeOrder, highlights, services, notes } = await getPortfolioContent();
  const headings = site.sections;
  const homepageOrder = homeOrder.filter((section) => section !== "journey");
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
    notes: <section id="Blogs" className="site-container site-section" aria-labelledby="notes-heading">
        <div className="site-editorial-head site-notes-head">
          <div>
            <p className="site-label site-section-label">TECHNICAL WRITING &amp; NOTES</p>
            <h2 id="notes-heading" className="site-heading">Engineering notes &amp; <em>architectural thoughts.</em></h2>
          </div>
          <Link href="/notes" className="site-notes-all">All articles ({notes.length}) <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <NoteList notes={notes} />
      </section>,
    vault: <div className="site-vault-area"><FutureVault heading={headings.vaultHeading} intro={headings.vaultIntro} button={headings.vaultButton} /></div>,
    contact: <ContactSection resumeUrl={profile.resumeUrl} site={site} />,
  };

  return (
    <SiteFrame site={site} profile={profile} order={homepageOrder}>
      <PortfolioHero profile={profile} site={site} highlights={highlights} order={homepageOrder} />
      {homepageOrder.map((section) => <Fragment key={section}>{sections[section]}</Fragment>)}
    </SiteFrame>
  );
}
