import { ArrowUpRight as ExternalLink, Github as GitHub, Linkedin as LinkedIn, Mail } from "@deemlol/next-icons";
import { AtSign, Code2 } from "lucide-react";
import type { SiteSettings } from "@/lib/site-settings";

type Identity = SiteSettings["identity"];

export function SocialLinks({ identity, variant }: { identity: Identity; variant: "hero" | "footer" }) {
  const iconOnly = variant === "hero";
  return <>
    {identity.github && <a className={iconOnly ? "site-hero-social-link" : undefined} href={identity.github} target="_blank" rel="noopener noreferrer" aria-label={iconOnly ? "GitHub" : undefined} title={iconOnly ? "GitHub" : undefined}>
      <GitHub className={iconOnly ? "site-hero-social-icon" : undefined} size={iconOnly ? 19 : 16} aria-hidden="true" />{!iconOnly && "GitHub"}
    </a>}
    {identity.linkedin && <a className={iconOnly ? "site-hero-social-link" : undefined} href={identity.linkedin} target="_blank" rel="noopener noreferrer" aria-label={iconOnly ? "LinkedIn" : undefined} title={iconOnly ? "LinkedIn" : undefined}>
      <LinkedIn className={iconOnly ? "site-hero-social-icon" : undefined} size={iconOnly ? 19 : 16} aria-hidden="true" />{!iconOnly && "LinkedIn"}
    </a>}
    {identity.x && <a href={identity.x} target="_blank" rel="noopener noreferrer">
      {iconOnly ? <AtSign size={16} aria-hidden="true" /> : <ExternalLink size={14} aria-hidden="true" />}{!iconOnly && "X (Twitter)"}
      {iconOnly && "X"}
    </a>}
    {identity.devto && <a href={identity.devto} target="_blank" rel="noopener noreferrer">
      {iconOnly ? <Code2 size={16} aria-hidden="true" /> : <ExternalLink size={14} aria-hidden="true" />}{!iconOnly && "Dev.to"}
      {iconOnly && "Dev.to"}
    </a>}
    {identity.email && <a className={iconOnly ? "site-hero-social-link" : undefined} href={`mailto:${identity.email}`} aria-label={iconOnly ? "Email" : undefined} title={iconOnly ? "Email" : undefined}>
      <Mail className={iconOnly ? "site-hero-social-icon" : undefined} size={iconOnly ? 19 : 16} aria-hidden="true" />{!iconOnly && "Email"}
    </a>}
  </>;
}
