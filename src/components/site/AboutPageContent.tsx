import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import type { Journey, Profile } from "@/lib/portfolio-store";
import type { Service, SiteSettings } from "@/lib/site-settings";
import { MediaImage } from "./MediaImage";

export function AboutIntro({ site, profile, journey }: { site: SiteSettings; profile: Profile; journey: Journey[] }) {
  const { identity, hero, sections } = site;
  const name = `${identity.firstName} ${identity.lastName}`;
  const latestRole = journey.find((entry) => entry.tags.some((tag) => tag.toLowerCase() === "experience")) ?? journey[0];
  const email = identity.email;
  const primaryStack = hero.stack.split(",").map((tool) => tool.trim()).filter(Boolean).slice(0, 3).join(", ");

  return (
    <section className="site-container site-section site-about-intro" aria-labelledby="about-intro-heading">
      <div className="site-about-intro-grid">
        <div className="site-about-intro-copy">
          <p className="site-label site-section-label">ABOUT</p>
          <h1 id="about-intro-heading" className="site-heading site-about-title">Backend systems <em>built for scale.</em></h1>
          {sections.aboutBio && <p className="site-about-lead">{sections.aboutBio}</p>}
          {hero.bio && <p className="site-about-secondary">{hero.bio}</p>}
          <div className="site-actions site-about-actions">
            {email && <a href={`mailto:${email}?subject=${encodeURIComponent("Schedule a meeting")}`} className="site-button site-button-primary">Schedule a meeting <ArrowUpRight size={16} aria-hidden="true" /></a>}
            {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="site-button site-button-quiet">{hero.resumeLabel} <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
        </div>

        <aside className="site-about-profile" aria-label={`${name} profile summary`}>
          <div className="site-about-profile-identity">
            {identity.portrait
              ? <MediaImage src={identity.portrait} alt={name} width={64} height={64} sizes="64px" className="site-about-profile-image" />
              : <span className="site-about-profile-mark" aria-hidden="true">{identity.mark}</span>}
            <div className="site-about-profile-name"><strong>{name}</strong><span>{profile.headline}</span><small><i aria-hidden="true" />{profile.statusBadge}</small></div>
          </div>
          <dl className="site-about-profile-facts">
            <div><dt>Focus</dt><dd>Backend &amp; APIs</dd></div>
            <div><dt>Primary stack</dt><dd>{primaryStack || "Full-stack JavaScript"}</dd></div>
            <div><dt>Experience</dt><dd>{latestRole?.period || "Software development"}</dd></div>
            <div><dt>Location</dt><dd><MapPin size={14} aria-hidden="true" />{identity.location || "Mirpur, Dhaka, Bangladesh"}{identity.timezone ? ` · ${identity.timezone}` : ""}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

export function AboutServices({ services, site }: { services: Service[]; site: SiteSettings }) {
  return (
    <section id="Services" className="site-container site-section site-about-services" aria-labelledby="about-services-heading">
      <div className="site-about-services-head">
        <div>
          <p className="site-label site-section-label">WHAT I DO</p>
          <h2 id="about-services-heading" className="site-heading">Focused on the backend.</h2>
        </div>
        <Link href="/#Services" className="site-about-services-link">ALL SERVICES <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
      <div className="site-about-services-grid">
        {services.slice(0, 4).map((service, index) => (
          <article className="site-about-service" key={service.id}>
            <div className="site-about-service-meta"><span>{service.category || service.id.toUpperCase()}</span><span>{String(index + 1).padStart(2, "0")}</span></div>
            <h3>{service.title} {service.titleAccent && <em>{service.titleAccent}</em>}</h3>
            {!!service.tools?.length && <ul className="site-about-service-tags">{service.tools.slice(0, 4).map((tool) => <li key={tool}>{tool}</li>)}</ul>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutProjectsCallout() {
  return (
    <section className="site-container site-about-callout-section" aria-label="Explore portfolio projects">
      <div className="site-about-callout">
        <div><h2>Projects and milestones</h2><p>Explore shipped work alongside the experience and education that shaped it.</p></div>
        <Link href="/projects" className="site-button site-button-quiet">View projects <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
