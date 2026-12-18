import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Mail } from "@deemlol/next-icons";
import type { Profile } from "@/lib/portfolio-store";
import type { HomeSection, SiteSettings } from "@/lib/site-settings";
import { SiteHeader } from "./SiteHeader";
import { SiteMark } from "./SiteMark";
import { SocialLinks } from "./SocialLinks";

export async function SiteFrame({ children, site, profile, order }: { children: ReactNode; site: SiteSettings; profile: Profile; order: HomeSection[] }) {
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
                <SiteMark identity={identity} />
                <span className="site-footer-name"><strong>{name}</strong><small>{profile.headline.toUpperCase()}</small></span>
              </Link>
              <p>{site.pages.footerText}</p>
              <div className="site-footer-availability">
                <span className="site-footer-availability-pill"><i aria-hidden="true" />AVAILABLE FOR OPPORTUNITIES</span>
                <span>{identity.location || "Mirpur, Dhaka, Bangladesh"}</span>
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
              <SocialLinks identity={identity} variant="footer" />
            </nav>
          </div>
          <div className="site-footer-meta">
            <p>{"©"} {new Date().getFullYear()} KSAJJADHOSSEN — ARCHITECTED WITH PRECISION</p>
            <div className="site-footer-meta-right"><span>PRIVACY POLICY</span><span>{identity.location || "Mirpur, Dhaka, Bangladesh"} ({identity.timezone || "UTC+6"}) <i aria-hidden="true">•</i> PRODUCTION READY</span></div>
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
