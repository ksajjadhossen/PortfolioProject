import Link from "next/link";
import { Github as GitHub, Linkedin as LinkedIn, Mail, ArrowUpRight as ExternalLink } from "@deemlol/next-icons";
import { ArrowUpRight, AtSign, Braces, Check, Code2, Database, GitBranch, LayoutPanelLeft, MapPin } from "lucide-react";
import type { Journey, Profile } from "@/lib/portfolio-store";
import type { Highlight, HomeSection, Service, SiteSettings } from "@/lib/site-settings";
import { MediaImage } from "./MediaImage";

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
  const nameParts = identity.firstName.trim().split(/\s+/).filter(Boolean);
  const nameAccent = nameParts.pop() ?? identity.firstName;
  const namePrefix = nameParts.join(" ");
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
            <span className="site-hero-firstline">{namePrefix && <>{namePrefix} </>}<span className="site-hero-name-accent">{nameAccent}</span></span>
            <span className="site-hero-surname">{identity.lastName}</span>
          </h1>
          <p className="site-hero-description">{hero.bio}</p>
          <div className="site-actions">
            {hero.primaryLabel && primaryHref && <Link href={primaryHref} className="site-button site-button-primary">{hero.primaryLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
            {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="site-button site-button-quiet site-hero-resume">View Resume <ExternalLink size={16} aria-hidden="true" /></a>}
          </div>
          <div className="site-hero-details" id="Skills">
            {stack.length > 0 && <div className="site-hero-stack">
              <h2 className="site-label">{hero.stackHeading}</h2>
              <ul className="site-tags">{stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </div>}
            <div className="site-hero-links">
              {identity.location && <span><MapPin className="site-hero-location-icon" size={16} aria-hidden="true" />{identity.location}</span>}
              {identity.github && <a className="site-hero-social-link" href={identity.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><GitHub className="site-hero-social-icon" size={19} aria-hidden="true" /></a>}
              {identity.linkedin && <a className="site-hero-social-link" href={identity.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><LinkedIn className="site-hero-social-icon" size={19} aria-hidden="true" /></a>}
              {identity.x && <a href={identity.x} target="_blank" rel="noopener noreferrer"><AtSign size={16} aria-hidden="true" />X</a>}
              {identity.devto && <a href={identity.devto} target="_blank" rel="noopener noreferrer"><Code2 size={16} aria-hidden="true" />Dev.to</a>}
              {identity.email && <a className="site-hero-social-link" href={`mailto:${identity.email}`} aria-label="Email" title="Email"><Mail className="site-hero-social-icon" size={19} aria-hidden="true" /></a>}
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

export function Services({ services, site }: { services: Service[]; site: SiteSettings }) {
  const { sections } = site;
  return (
    <section id="Services" className="site-section site-container" aria-labelledby="services-heading">
      <div className="site-editorial-head site-services-head">
        <div>
          {sections.servicesLabel && <p className="site-label site-section-label">{sections.servicesLabel}</p>}
          <h2 id="services-heading" className="site-heading">{sections.servicesHeading}{sections.servicesAccent && <> <em>{sections.servicesAccent}</em></>}</h2>
        </div>
        {sections.servicesIntro && <p className="site-editorial-aside">{sections.servicesIntro}</p>}
      </div>
      <div className="site-services-grid">
        {services.map(({ id, category, title, titleAccent, detail, capabilities, tools }, index) => (
          <article key={id} className="site-service">
            <div className="site-service-meta">
              <span>{category || "CAPABILITY"}</span>
              <span>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3>{title}{titleAccent && <> <em>{titleAccent}</em></>}</h3>
            <p>{detail}</p>
            {!!capabilities?.length && <CheckList entries={capabilities} />}
            {!!tools?.length && <ul className="site-tags">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function CheckList({ entries }: { entries: string[] }) {
  return <ul className="site-check-list">{entries.map((entry, index) => <li key={index}><Check size={15} aria-hidden="true" />{entry}</li>)}</ul>;
}

export function SkillsSection({ headings }: { headings: SiteSettings["sections"] }) {
  const groups = [
    { name: "Backend & APIs", icon: Braces, tools: splitTools(headings.skillsBackend), badges: { "Node.js": "Daily", "Express.js": "Daily", "REST API design": "Daily" } as Record<string, string> },
    { name: "Database & cache", icon: Database, tools: splitTools(headings.skillsData), badges: { MongoDB: "Core", Mongoose: "Core" } as Record<string, string> },
    { name: "Frontend craft", icon: LayoutPanelLeft, tools: splitTools(headings.skillsFrontend), badges: { React: "Stack", "Next.js": "Stack", TypeScript: "Stack", "Tailwind CSS": "Stack" } as Record<string, string> },
    { name: "DevOps, CMS & tooling", icon: GitBranch, tools: [...splitTools(headings.skillsTooling), ...splitTools(headings.skillsCms)], badges: { "Git / GitHub": "Prod", Vercel: "Prod", Linux: "Daily", "VS Code": "Prod", Postman: "Prod" } as Record<string, string> },
  ].map((group) => ({
    ...group,
    tools: group.tools.filter((tool) => !["render", "cloudinary", "bullmq", "websockets", "websocket"].includes(tool.toLowerCase().replace(/[^a-z0-9]/g, ""))),
  }));

  return <section id="TechnicalSkills" className="site-container site-section" aria-labelledby="skills-heading">
    <div className="site-editorial-head site-skills-head">
      <div>
        {headings.skillsLabel && <p className="site-label site-section-label">{headings.skillsLabel}</p>}
        <h2 id="skills-heading" className="site-heading">{headings.skillsHeading}{headings.skillsAccent && <> <em>{headings.skillsAccent}</em></>}</h2>
      </div>
      {headings.skillsIntro && <p className="site-editorial-aside">{headings.skillsIntro}</p>}
    </div>
    <div className="site-skills-grid">
      {groups.map(({ name, icon: Icon, tools, badges }) => <article key={name} className="site-skill">
        <h3><Icon size={17} aria-hidden="true" /><span>{name}</span></h3>
        <ul>{tools.map((tool) => <li key={tool}><span>{tool}</span>{badges[tool] && <span className="site-skill-badge">{badges[tool]}</span>}</li>)}</ul>
      </article>)}
    </div>
  </section>;
}

export function JourneySection({ entries, headings, standalone = false }: { entries: Journey[]; headings: SiteSettings["sections"]; standalone?: boolean }) {
  return (
    <section id="About" className={`site-container site-section${standalone ? " site-about-journey" : " site-split"}`} aria-labelledby="journey-heading">
      <div>
        {headings.journeyLabel && <p className="site-label site-section-label">{headings.journeyLabel}</p>}
        {standalone
          ? <h1 id="journey-heading" className="site-heading">{headings.journeyHeading}</h1>
          : <h2 id="journey-heading" className="site-heading">{headings.journeyHeading}</h2>}
        {!standalone && headings.aboutBio && <p className="site-about-copy">{headings.aboutBio}</p>}
      </div>
      {entries.length ? <ol className={`site-journey${standalone ? " site-about-experience-list" : ""}`}>
        {entries.map((entry) => (
          <li key={entry.id}>
            {standalone
              ? <div className="site-about-journey-meta"><p className="site-label">{entry.period}</p><p className="site-organization">{entry.organization}</p></div>
              : <p className="site-label">{entry.period}</p>}
            <div>
              <h3>{entry.title}</h3>
              {!standalone && <p className="site-organization">{entry.organization}</p>}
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

export function ContactSection({ resumeUrl }: { resumeUrl: string | null }) {
  const email = "ksajjadhossen07@gmail.com";
  return (
    <section id="Contact" className="site-container site-section" aria-labelledby="contact-heading">
      <div className="site-conversation-card">
        <div className="site-conversation-layout">
          <div className="site-conversation-copy">
            <p className="site-label site-conversation-eyebrow"><span aria-hidden="true">•</span> START A CONVERSATION</p>
            <h2 id="contact-heading" className="site-heading site-conversation-heading">
              <span>Have a system</span>
              <span>worth <em>architecting?</em></span>
            </h2>
            <p className="site-conversation-description">Whether you are hiring for a Software Developer role, need a scalable full-stack web app, or want a clean WordPress/Elementor build, my inbox is open.</p>
            <div className="site-conversation-meta">
              <span><MapPin size={15} aria-hidden="true" />Dhaka, Bangladesh <span aria-hidden="true">•</span> UTC+6</span>
              <a href={`mailto:${email}`}><Mail size={15} aria-hidden="true" />{email}</a>
            </div>
          </div>
          <div className="site-conversation-actions" role="group" aria-label="Contact options">
            <a className="site-conversation-button is-primary" href={`mailto:${email}?subject=${encodeURIComponent("Schedule a meeting")}`}>SCHEDULE A MEETING</a>
            <a className="site-conversation-button" href={`mailto:${email}?subject=${encodeURIComponent("Project inquiry")}`}>SEND INQUIRY</a>
            {resumeUrl && <a className="site-conversation-button" href={resumeUrl} target="_blank" rel="noopener noreferrer">RESUME <ExternalLink size={14} aria-hidden="true" /></a>}
          </div>
        </div>
      </div>
    </section>
  );
}
