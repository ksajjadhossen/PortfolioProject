import type { Metadata } from "next";
import { NoteList } from "@/components/site/NoteList";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getPortfolioContent();
  return { title: site.pages.notesHeading, description: site.pages.notesIntro };
}

export default async function NotesPage() {
  const { notes, site, profile, homeOrder } = await getPortfolioContent();
  return (
    <SiteFrame site={site} profile={profile} order={homeOrder}>
      <section className="site-container site-section site-index" aria-labelledby="notes-title">
        <h1 id="notes-title" className="site-display">{site.pages.notesHeading}</h1>
        {site.pages.notesIntro && <p className="site-intro">{site.pages.notesIntro}</p>}
        <NoteList notes={notes} />
      </section>
    </SiteFrame>
  );
}
