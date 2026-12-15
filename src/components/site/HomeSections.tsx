import Link from "next/link";
import { ArrowUpRight, Braces, Database, ExternalLink, GitBranch, LayoutPanelLeft, Mail, MapPin, Phone } from "lucide-react";
import type { Journey, Profile } from "@/lib/portfolio-store";
import type { Highlight, HomeSection, Service, SiteSettings } from "@/lib/site-settings";
import { ContactForm } from "./ContactForm";
import { MediaImage } from "./MediaImage";

const icons = { interface: LayoutPanelLeft, code: Braces, database: Database, integration: GitBranch };

export function PortfolioHero({ profile, site, highlights, order }: { profile: Profile; site: SiteSettings; highlights: Highlight[]; order: HomeSection[] }) {
  const { identity, hero } = site;
  const name = `${identity.firstName} ${identity.lastName}`;
  const stack = [...new Set(hero.stack.split(",").map((tool) => tool.trim()).filter(Boolean))];
  const primaryHref = (hero.primaryLink === "/#Contact" || hero.primaryLink === "#Contact") && !order.includes("contact")
    ? identity.email ? `mailto:${identity.email}` : ""
    : hero.primaryLink;
  return (
    <div id="Home">
      <section className="site-container site-hero" aria-labelledby="hero-heading">
        <div className="site-hero-copy">
          <p className="site-hero-status"><i aria-hidden="true" />{profile.statusBadge}</p>
          <p className="site-label site-hero-role">{profile.headline}</p>
          <h1 id="hero-heading">{identity.firstName}<span>{identity.lastName}</span></h1>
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
            {identity.portrait ? <MediaImage src={identity.portrait} alt={name} fill preload sizes="(max-width: 800px) 90vw, 420px" /> : <span className="site-portrait-initials" aria-hidden="true">{identity.mark}</span>}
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
    <section id="Services" className="site-services site-section" aria-labelledby="services-heading">
      <div className="site-container site-services-layout">
        <div>
          {sections.servicesLabel && <p className="site-label">{sections.servicesLabel}</p>}
          <h2 id="services-heading" className="site-heading">{sections.servicesHeading}</h2>
          {sections.servicesIntro && <p>{sections.servicesIntro}</p>}
          {sections.servicesLink && (contactVisible || identity.email) && <Link href={contactVisible ? "#Contact" : `mailto:${identity.email}`} className="site-text-link">{sections.servicesLink} <ArrowUpRight size={18} aria-hidden="true" /></Link>}
        </div>
        <div className="site-services-grid">
          {services.map(({ id, title, detail, icon }) => {
            const Icon = icons[icon];
            return <article key={id} className="site-service">
              <Icon size={24} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p>{detail}</p>
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}

export function JourneySection({ entries, headings }: { entries: Journey[]; headings: SiteSettings["sections"] }) {
  return (
    <section id="Education" className="site-container site-section site-split" aria-labelledby="journey-heading">
      <div>
        {headings.journeyLabel && <p className="site-label">{headings.journeyLabel}</p>}
        <h2 id="journey-heading" className="site-heading">{headings.journeyHeading}</h2>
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
          {contact.label && <p className="site-label">{contact.label}</p>}
          <h2 id="contact-heading" className="site-heading">{contact.heading}</h2>
          {contact.intro && <p>{contact.intro}</p>}
          <div className="site-contact-links">
            {identity.email && <a href={`mailto:${identity.email}`} className="site-text-link"><Mail size={17} aria-hidden="true" />{identity.email}</a>}
            {identity.phone && <a href={`tel:${identity.phone.replace(/[^+\d]/g, "")}`} className="site-text-link"><Phone size={17} aria-hidden="true" />{identity.phone}</a>}
          </div>
        </div>
        <ContactForm content={contact} />
      </div>
    </section>
  );
}
