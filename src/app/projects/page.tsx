import type { Metadata } from "next";
import Link from "next/link";
import { ProjectGallery } from "@/components/site/ProjectGallery";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getPortfolioContent();
  return { title: site.pages.projectsHeading, description: site.pages.projectsIntro };
}

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const [{ projects, site, profile, homeOrder }, { category }] = await Promise.all([getPortfolioContent(), searchParams]);
  const categories = [...new Set(projects.map((project) => project.category))].sort((a, b) => a.localeCompare(b));
  const chosen = typeof category === "string" && categories.includes(category) ? category : undefined;
  const visibleProjects = chosen ? projects.filter((project) => project.category === chosen) : projects;

  return (
    <SiteFrame site={site} profile={profile} order={homeOrder}>
      <section className="site-container site-section site-index" aria-labelledby="projects-heading">
        <h1 id="projects-heading" className="site-display">{site.pages.projectsHeading}</h1>
        {site.pages.projectsIntro && <p className="site-intro">{site.pages.projectsIntro}</p>}
        {!!categories.length && (
          <nav aria-label="Project categories" className="site-filters">
            <Link href="/projects" aria-current={!chosen ? "page" : undefined}>{site.sections.workLink}</Link>
            {categories.map((item) => (
              <Link key={item} href={`/projects?${new URLSearchParams({ category: item })}`} aria-current={chosen === item ? "page" : undefined}>{item}</Link>
            ))}
          </nav>
        )}
        <ProjectGallery projects={visibleProjects} />
      </section>
    </SiteFrame>
  );
}
