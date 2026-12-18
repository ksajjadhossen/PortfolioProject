import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Github as GitHub, Linkedin as LinkedIn, Mail, ArrowUpRight as ExternalLink } from "@deemlol/next-icons";
import type { HomeSection, SiteSettings } from "@/lib/site-settings";
import { SiteHeader } from "./SiteHeader";
import { MediaImage } from "./MediaImage";

export async function SiteFrame({ children, site, order }: { children: ReactNode; site: SiteSettings; order: HomeSection[] }) {
  const preference = (await cookies()).get("portfolio-theme")?.value;
  const theme = preference === "light" || preference === "dark" ? preference : site.appearance.theme;
  const { identity } = site;
  const name = `${identity.firstName} ${identity.lastName}`;
  return (
    <div className="site-shell" data-theme={theme} data-accent={site.appearance.accent}>
      <a className="site-skip" href="#main-content">Skip to content</a>
      <SiteHeader site={site} order={order} initialTheme={theme} />
      <main id="main-content">{children}</main>
      <footer className="site-footer">
        <div className="site-container">
          <div className="site-footer-divider" aria-hidden="true"><span /></div>
          <div className="site-footer-row">
            <div className="site-footer-brand">
              <Link href="/" className="site-footer-identity">
                <span className="site-mark" aria-hidden="true">{identity.logo ? <MediaImage src={identity.logo} alt="" width={36} height={36} /> : identity.mark}</span>
                <span className="site-footer-name"><strong>{name}</strong><small>SOFTWARE DEVELOPER</small></span>
              </Link>
              <p>Backend development and API integration, with frontend craft on the side.</p>
              <div className="site-footer-availability">
                <span className="site-footer-availability-pill"><i aria-hidden="true" />AVAILABLE FOR OPPORTUNITIES</span>
                <span>{identity.location || "Dhaka, Bangladesh"}</span>
              </div>
            </div>
            <nav aria-label="Explore">
              <h2 className="site-label">Explore</h2>
              <Link href="/">Home</Link>
              <Link href="/about">About</Link>
              <Link href="/#Services">Services</Link>
              <Link href="/#Contact">Contact</Link>
            </nav>
            <nav aria-label="Work">
              <h2 className="site-label">Work</h2>
              <Link href="/projects">Projects</Link>
              <Link href="/#Projects">Creative</Link>
              <Link href="/about#About">Achievements</Link>
            </nav>
            <nav aria-label="Resources">
              <h2 className="site-label">Resources</h2>
              <Link href="/notes">Blogs</Link>
              {identity.email && <a href={`mailto:${identity.email}?subject=Partnership%20inquiry`}><Mail size={16} aria-hidden="true" />Partners</a>}
            </nav>
            <nav aria-label="Connect">
              <h2 className="site-label">Connect</h2>
              {identity.linkedin && <a href={identity.linkedin} target="_blank" rel="noopener noreferrer"><LinkedIn size={16} aria-hidden="true" />LinkedIn</a>}
              {identity.github && <a href={identity.github} target="_blank" rel="noopener noreferrer"><GitHub size={16} aria-hidden="true" />GitHub</a>}
              {identity.x && <a href={identity.x} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden="true" />X (Twitter)</a>}
              {identity.devto && <a href={identity.devto} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden="true" />Dev.to</a>}
              {identity.email && <a href={`mailto:${identity.email}`}><Mail size={16} aria-hidden="true" />Email</a>}
            </nav>
          </div>
          <div className="site-footer-meta">
            <p>{"©"} {new Date().getFullYear()} KSAJJADHOSSEN — ARCHITECTED WITH PRECISION</p>
            <div className="site-footer-meta-right"><span>PRIVACY POLICY</span><span>DHAKA (UTC+6) <i aria-hidden="true">•</i> PRODUCTION READY</span></div>
          </div>
          <div className="site-footer-watermark-wrap">
            <svg className="site-footer-watermark w-full h-auto block select-none pointer-events-none" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
              <text x="600" y="158" textAnchor="middle" textLength="1200" lengthAdjust="spacingAndGlyphs" fontSize="150" fontWeight="780" fontFamily="var(--font-display), sans-serif">KSAJJADHOSSEN</text>
            </svg>
          </div>
        </div>
      </footer>
    </div>
  );
}
