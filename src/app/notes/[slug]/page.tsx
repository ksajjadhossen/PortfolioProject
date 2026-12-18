import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, { notes }] = await Promise.all([params, getPortfolioContent()]);
  const note = notes.find((item) => item.slug === slug);
  return note ? { title: note.title, description: note.description } : { title: "Note unavailable" };
}

export default async function NotePage({ params }: Props) {
  const [{ slug }, { notes, site, profile, homeOrder }] = await Promise.all([params, getPortfolioContent()]);
  const note = notes.find((item) => item.slug === slug);
  if (!note) notFound();

  return (
    <SiteFrame site={site} profile={profile} order={homeOrder}>
      <article className="site-container site-section site-article">
        <Link href="/notes" className="site-text-link"><ArrowLeft size={18} aria-hidden="true" />{site.sections.notesLink}</Link>
        <header>
          <p className="site-label">{note.topic}</p>
          <h1 className="site-display">{note.title}</h1>
          <p className="site-intro">{note.description}</p>
        </header>
        <div className="site-article-body">
          {note.sections.map((section, index) => (
            <section key={index}>
              {section.heading && <h2>{section.heading}</h2>}
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      </article>
    </SiteFrame>
  );
}
