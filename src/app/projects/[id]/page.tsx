import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ProjectVisual } from "@/components/site/ProjectGallery";
import { SiteFrame } from "@/components/site/SiteFrame";
import { getPortfolioContent } from "@/lib/portfolio";
import { mediaFor, projectUrl } from "@/lib/site-content";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ id }, { projects }] = await Promise.all([params, getPortfolioContent()]);
  const project = projects.find((item) => item.id === id);
  return project ? { title: project.title, description: project.description } : { title: "Project unavailable" };
}

export default async function ProjectPage({ params }: Props) {
  const [{ id }, { projects, site, profile, homeOrder }] = await Promise.all([params, getPortfolioContent()]);
  const position = projects.findIndex((item) => item.id === id);
  if (position < 0) notFound();

  const project = projects[position];
  const media = mediaFor(project);
  const next = projects.length > 1 ? projects[(position + 1) % projects.length] : undefined;

  return (
    <SiteFrame site={site} profile={profile} order={homeOrder}>
      <article className="site-container site-section site-detail">
        <Link href="/projects" className="site-text-link"><ArrowLeft size={18} aria-hidden="true" />{site.sections.workLink}</Link>
        <header>
          <p className="site-label">{project.category}</p>
          <h1 className="site-display">{project.title}</h1>
          <p className="site-intro">{project.description}</p>
          {(project.liveUrl || project.githubUrl) && (
            <div className="site-actions">
              {project.liveUrl && <a className="site-button site-button-primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={18} aria-hidden="true" /></a>}
              {project.githubUrl && <a className="site-button site-button-quiet" href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source code <ArrowUpRight size={18} aria-hidden="true" /></a>}
            </div>
          )}
        </header>
        {media.image && <ProjectVisual project={project} large />}
        {(media.highlights.length > 0 || project.techStack.length > 0) && (
          <div className="site-detail-columns">
            {media.highlights.length > 0 && (
              <section aria-labelledby="project-features">
                <h2 id="project-features">{site.pages.featuresHeading}</h2>
                <ul className="site-feature-list">{media.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            )}
            {!!project.techStack.length && (
              <section aria-labelledby="project-stack">
                <h2 id="project-stack">{site.pages.projectStackHeading}</h2>
                <ul className="site-tags">{project.techStack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
              </section>
            )}
          </div>
        )}
        {next && (
          <div className="site-detail-next"><span className="site-label">Next project</span><Link className="site-text-link" href={projectUrl(next.id)}>{next.title} <ArrowUpRight size={22} aria-hidden="true" /></Link></div>
        )}
      </article>
    </SiteFrame>
  );
}
