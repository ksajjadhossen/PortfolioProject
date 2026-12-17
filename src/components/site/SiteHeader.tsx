"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Moon, Sun } from "lucide-react";
import type { HomeSection, SiteSettings } from "@/lib/site-settings";
import { MediaImage } from "./MediaImage";

export function SiteHeader({ site, order, initialTheme }: { site: SiteSettings; order: HomeSection[]; initialTheme: string }) {
  const pathname = usePathname();
  const menu = useRef<HTMLUListElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [theme, setTheme] = useState(initialTheme);
  const [systemDark, setSystemDark] = useState(false);
  const dark = theme === "dark" || (theme === "system" && systemDark);
  const { identity, navigation } = site;
  const name = `${identity.firstName} ${identity.lastName}`;
  const contactHref = order.includes("contact") ? "/#Contact" : identity.email ? `mailto:${identity.email}` : "";
  const links = [
    { label: order.includes("journey") ? navigation.about : "", href: "/#Education", page: null },
    { label: navigation.work, href: pathname === "/" && order.includes("work") ? "/#Projects" : "/projects", page: "/projects" },
    { label: order.includes("services") ? navigation.services : "", href: "/#Services", page: null },
    { label: navigation.notes, href: "/notes", page: "/notes" },
  ].filter(({ label }) => label);

  useEffect(() => {
    const screen = window.matchMedia("(min-width: 52rem)");
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => { setWide(screen.matches); setSystemDark(scheme.matches); };
    sync();
    screen.addEventListener("change", sync);
    scheme.addEventListener("change", sync);
    return () => {
      screen.removeEventListener("change", sync);
      scheme.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setStuck(!entry.isIntersecting && entry.boundingClientRect.bottom <= 12);
    }, { rootMargin: "-12px 0px 0px 0px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, []);

  function close() {
    if (!wide && menu.current?.hasAttribute("popover")) menu.current.hidePopover?.();
  }

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    setTheme(next);
    header.current?.closest(".site-shell")?.setAttribute("data-theme", next);
    document.cookie = `portfolio-theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  }

  return (
    <>
      <div ref={sentinel} className="site-header-spacer" aria-hidden="true" />
      <header className="site-bar" ref={header} data-stuck={stuck || undefined}>
      <div className="site-container site-nav-row">
        <Link href="/" className="site-brand" aria-label={name} onClick={close} aria-current={pathname === "/" ? "page" : undefined}>
          <span className="site-mark" aria-hidden="true">
            {identity.logo ? <MediaImage src={identity.logo} alt="" width={36} height={36} /> : identity.mark}
          </span>
        </Link>
        <nav aria-label="Main navigation" className="site-navigation">
          <button type="button" className="site-menu-button" popoverTarget="site-menu" aria-controls="site-menu">
            <Menu size={18} aria-hidden="true" /> Menu
          </button>
          <ul className="site-menu" id="site-menu" popover={wide ? undefined : "auto"} ref={menu}>
            {links.map(({ href, label, page }) => (
              <li key={href}>
                <Link href={href} onClick={close} aria-current={page && (pathname === page || pathname.startsWith(`${page}/`)) ? "page" : undefined}>
                  {label}
                </Link>
              </li>
            ))}
            {contactHref && navigation.contact && <li className="site-mobile-contact"><Link href={contactHref} onClick={close}>{navigation.contact}</Link></li>}
          </ul>
        </nav>
        <div className="site-header-actions">
          <button className="site-theme-toggle" type="button" aria-label="Dark theme" aria-pressed={dark} onClick={toggleTheme}>
            {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
          {contactHref && navigation.contact && <Link className="site-nav-contact" href={contactHref} onClick={close}><span className="site-nav-status" aria-hidden="true" />{navigation.contact} <ArrowUpRight size={15} aria-hidden="true" /></Link>}
        </div>
      </div>
      </header>
    </>
  );
}
