import type { SiteSettings } from "@/lib/site-settings";
import { MediaImage } from "./MediaImage";

export function SiteMark({ identity }: { identity: SiteSettings["identity"] }) {
  return (
    <span className="site-mark" aria-hidden="true">
      {identity.logo ? <MediaImage src={identity.logo} alt="" width={36} height={36} sizes="36px" /> : identity.mark}
    </span>
  );
}
