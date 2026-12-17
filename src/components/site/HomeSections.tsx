import Link from "next/link";
import { ArrowUpRight, Braces, Check, Database, ExternalLink, GitBranch, LayoutPanelLeft, Mail, MapPin, Phone } from "lucide-react";
import type { Journey, Profile } from "@/lib/portfolio-store";
import type { Highlight, HomeSection, Service, SiteSettings } from "@/lib/site-settings";
import { ContactForm } from "./ContactForm";
import { MediaImage } from "./MediaImage";

const icons = { interface: LayoutPanelLeft, code: Braces, database: Database, integration: GitBranch };

function splitTools(value: string) {
  return [...new Set(value.split(",").map((tool) => tool.trim()).filter(Boolean))];
}

export function SectionHeading({ id, label, title, accent }: { id: string; label?: string; title: string; accent?: string }) {
  return <div>
    {label && <p className="site-label site-section-label">{label}</p>}
    <h2 id={id} className="site-heading">{title}{accent && <> <em>{accent}</em></>}</h2>
  </div>;
}

export function PortfolioHero({ profile, site, highlights, order }: { profile: Profile; site: SiteSettings; highlights: Highlight[]; order: HomeSection[] }) {
  const { identity, hero } = site;
  const name = `${identity.firstName} ${identity.lastName}`;
  const stack = splitTools(hero.stack);
  const primaryHref = (hero.primaryLink === "/#Contact" || hero.primaryLink === "#Contact") && !order.includes("contact")
    ? identity.email ? `mailto:${identity.email}` : ""
    : hero.primaryLink;
  return (
    <div id="Home">
      <section className="site-container site-hero" aria-labelledby="hero-heading">
        <div className="site-hero-copy">
          <p className="site-hero-status"><i aria-hidden="true" />{profile.statusBadge}</p>
          <p className="site-label site-hero-role">{[profile.headline, hero.specialty].filter(Boolean).join(" · ")}</p>
          <h1 id="hero-heading">
            {identity.firstName}
            <span className="site-hero-surname">{identity.lastName}</span>
          </h1>
          <p className="site-hero-description">{hero.bio}</p>
          <div className="site-actions">
            {hero.primaryLabel && primaryHref && <Link href={primaryHref} className="site-button site-button-primary">{hero.primaryLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
            {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="site-button site-button-quiet">{hero.resumeLabel} <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
          <div className="site-hero-details" id="Skills">
            {stack.length > 0 && <div className="site-hero-stack">
              <h2 className="site-label">{hero.stackHeading}</h2>
              <ul className="site-tags">{stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </div>}
            <div className="site-hero-links">
              {identity.location && <span><MapPin size={16} aria-hidden="true" />{identity.location}</span>}
              {identity.github && <a href={identity.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>}
              {identity.linkedin && <a href={identity.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>}
              {identity.email && <a href={`mailto:${identity.email}`} aria-label="Email"><Mail size={17} aria-hidden="true" /></a>}
            </div>
          </div>
        </div>
        <figure className="site-portrait">
          <div className="site-portrait-image">
            {identity.portrait ? <MediaImage src={identity.portrait} alt={name} fill preload sizes="(max-width: 440px) 90vw, 400px" /> : <span className="site-portrait-initials" aria-hidden="true">{identity.mark}</span>}
          </div>
          <figcaption>
            <div><strong>{name}</strong>{hero.photoCaption && <span>{hero.photoCaption}</span>}</div>
            {hero.photoStatus && <span className="site-photo-status"><i aria-hidden="true" />{hero.photoStatus}</span>}
          </figcaption>
        </figure>
      </section>
      {!!highlights.length && <dl className="site-container site-highlights" aria-label="Portfolio highlights">
        {highlights.map(({ label, value, detail }, index) => <div key={index}>
          <dt>{label}</dt><dd className="site-highlight-value">{value}</dd>{detail && <dd className="site-highlight-detail">{detail}</dd>}
        </div>)}
      </dl>}
    </div>
  );
}

export function Services({ services, site, contactVisible }: { services: Service[]; site: SiteSettings; contactVisible: boolean }) {
  const { sections, identity } = site;
  return (
    <section id="Services" className="site-section site-container" aria-labelledby="services-heading">
      <div className="site-editorial-head">
        <SectionHeading id="services-heading" label={sections.servicesLabel} title={sections.servicesHeading} accent={sections.servicesAccent} />
        <div className="site-editorial-aside">
          {sections.servicesIntro && <p>{sections.servicesIntro}</p>}
          {sections.servicesLink && (contactVisible || identity.email) && <Link href={contactVisible ? "#Contact" : `mailto:${identity.email}`} className="site-text-link">{sections.servicesLink} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
        </div>
      </div>
        <div className="site-services-grid">
          {services.map(({ id, title, detail, icon, capabilities, tools }) => {
            const Icon = icons[icon];
            return <article key={id} className="site-service">
              <span className="site-service-icon"><Icon size={20} strokeWidth={1.6} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{detail}</p>
              {!!capabilities?.length && <CheckList entries={capabilities} />}
              {!!tools?.length && <ul className="site-tags">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>}
            </article>;
          })}
        </div>
    </section>
  );
}

export function CheckList({ entries }: { entries: string[] }) {
  return <ul className="site-check-list">{entries.map((entry, index) => <li key={index}><Check size={15} aria-hidden="true" />{entry}</li>)}</ul>;
}

export function SkillsSection({ headings }: { headings: SiteSettings["sections"] }) {
  const groups = [
    { name: "Frontend", icon: LayoutPanelLeft, tools: splitTools(headings.skillsFrontend) },
    { name: "Backend & data", icon: Database, tools: splitTools(headings.skillsBackend) },
    { name: "Content management", icon: Braces, tools: splitTools(headings.skillsCms) },
    { name: "Workflow & deployment", icon: GitBranch, tools: splitTools(headings.skillsTooling) },
  ].filter(({ tools }) => tools.length > 0);
  if (!groups.length) return null;

  return <section id="TechnicalSkills" className="site-container site-section" aria-labelledby="skills-heading">
    <div className="site-editorial-head">
      <SectionHeading id="skills-heading" label={headings.skillsLabel} title={headings.skillsHeading} />
    </div>
    <div className="site-skills-grid">
      {groups.map(({ name, icon: Icon, tools }) => <article key={name} className="site-skill">
        <h3><Icon size={17} aria-hidden="true" />{name}</h3>
        <ul>{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
      </article>)}
    </div>
  </section>;
}

export function JourneySection({ entries, headings }: { entries: Journey[]; headings: SiteSettings["sections"] }) {
  return (
    <section id="Education" className="site-container site-section site-split" aria-labelledby="journey-heading">
      <div>
        <SectionHeading id="journey-heading" label={headings.journeyLabel} title={headings.journeyHeading} />
        {headings.aboutBio && <p className="site-about-copy">{headings.aboutBio}</p>}
      </div>
      {entries.length ? <ol className="site-journey">
        {entries.map((entry) => (
          <li key={entry.id}>
            <p className="site-label">{entry.period}</p>
            <div>
              <h3>{entry.title}</h3>
              <p className="site-organization">{entry.organization}</p>
              <p className="site-journey-copy">{entry.summary}</p>
              {entry.details && <p className="site-journey-copy">{entry.details}</p>}
              {entry.credentialId && <p className="site-muted">Credential ID {entry.credentialId}</p>}
              {entry.verifyUrl && <a href={entry.verifyUrl} target="_blank" rel="noopener noreferrer" className="site-text-link">Verify credential <ExternalLink size={14} aria-hidden="true" /></a>}
              {!!entry.tags.length && <ul className="site-tags">{entry.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol> : <p className="site-muted">No milestones have been added yet.</p>}
    </section>
  );
}

export function ContactSection({ site }: { site: SiteSettings }) {
  const { contact, identity } = site;
  return (
    <section id="Contact" className="site-contact site-section" aria-labelledby="contact-heading">
      <div className="site-container site-contact-layout">
        <div className="site-contact-copy">
          <SectionHeading id="contact-heading" label={contact.label} title={contact.heading} accent={contact.headingAccent} />
          {contact.intro && <p>{contact.intro}</p>}
          <div className="site-contact-links">
            {identity.location && <span><MapPin size={17} aria-hidden="true" />{identity.location}</span>}
            {identity.email && <a href={`mailto:${identity.email}`} className="site-text-link"><Mail size={17} aria-hidden="true" />{identity.email}</a>}
            {identity.phone && <a href={`tel:${identity.phone.replace(/[^+\d]/g, "")}`} className="site-text-link"><Phone size={17} aria-hidden="true" />{identity.phone}</a>}
          </div>
        </div>
        <ContactForm content={contact} />
      </div>
    </section>
  );
}
