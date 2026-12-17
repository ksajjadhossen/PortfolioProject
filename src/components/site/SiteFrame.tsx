import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
          <div className="site-footer-row">
            <div>
              <Link href="/" className="site-brand">
                <span className="site-mark" aria-hidden="true">{identity.logo ? <MediaImage src={identity.logo} alt="" width={36} height={36} /> : identity.mark}</span>
                {name}
              </Link>
              {site.pages.footerText && <p>{site.pages.footerText}</p>}
            </div>
            <nav aria-label="Explore">
              <h2 className="site-label">Explore</h2>
              <Link href="/">Home</Link>
              {order.includes("journey") && site.navigation.about && <Link href="/#Education">{site.navigation.about}</Link>}
              {order.includes("services") && site.navigation.services && <Link href="/#Services">{site.navigation.services}</Link>}
            </nav>
            <nav aria-label="Work">
              <h2 className="site-label">Work</h2>
              <Link href="/projects">{site.navigation.work || "Projects"}</Link>
              <Link href="/notes">{site.navigation.notes || "Notes"}</Link>
              {identity.portfolio && <a href={identity.portfolio} target="_blank" rel="noopener noreferrer">Portfolio URL <ArrowUpRight size={14} aria-hidden="true" /></a>}
            </nav>
            {(identity.github || identity.linkedin || identity.email || order.includes("contact")) && <nav aria-label="Connect">
              <h2 className="site-label">Connect</h2>
              {identity.github && <a href={identity.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>}
              {identity.linkedin && <a href={identity.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>}
              {identity.email && <a href={`mailto:${identity.email}`}>Email <ArrowUpRight size={14} aria-hidden="true" /></a>}
              {order.includes("contact") && <Link href="/#Contact">Contact</Link>}
            </nav>}
          </div>
          <div className="site-footer-meta">
            <p>© {new Date().getFullYear()} {name}</p>
            {identity.location && <p>{identity.location}</p>}
          </div>
        </div>
      </footer>
    </div>
  );
}
