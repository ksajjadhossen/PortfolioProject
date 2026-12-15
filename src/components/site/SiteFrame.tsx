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
        <div className="site-container site-footer-row">
          <Link href="/" className="site-brand">
            <span className="site-mark" aria-hidden="true">{identity.logo ? <MediaImage src={identity.logo} alt="" width={36} height={36} /> : identity.mark}</span>{name}
          </Link>
          <p>{site.pages.footerText || identity.location}</p>
          <nav aria-label="Social links">
            {identity.github && <a href={identity.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>}
            {identity.linkedin && <a href={identity.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>}
            {identity.email && <a href={`mailto:${identity.email}`}>Email <ArrowUpRight size={14} aria-hidden="true" /></a>}
          </nav>
        </div>
      </footer>
    </div>
  );
}
