import Link from "next/link";
import { BrowserShare, Github as GitHub } from "@deemlol/next-icons";
import { ArrowRight, Code } from "lucide-react";
import type { Project } from "@/lib/portfolio-store";
import { mediaFor, projectUrl } from "@/lib/site-content";
import type { SiteSettings } from "@/lib/site-settings";
import { CheckList, SectionHeading } from "./HomeSections";
import { MediaImage } from "./MediaImage";
import { ProjectMeta } from "./ProjectGallery";

export function FeaturedProjects({ projects, headings }: { projects: Project[]; headings: SiteSettings["sections"] }) {
  const featured = projects.filter(({ featured }) => featured);
  if (!featured.length) return null;

  return (
    <section id="FeaturedWork" className="site-container site-section" aria-labelledby="featured-heading">
      <div className="site-editorial-head site-featured-head">
        <SectionHeading id="featured-heading" label={headings.featuredLabel} title={headings.featuredHeading} accent={headings.featuredAccent} />
        <div className="site-editorial-aside site-featured-aside">
          {headings.featuredIntro && <p>{headings.featuredIntro}</p>}
          <Link href="/projects" className="site-text-link">{headings.workLink} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="site-featured-list">
        {featured.map((project, index) => {
          const { image, tone, highlights } = mediaFor(project);
          const href = projectUrl(project.id);

          return <article key={project.id} className="site-featured-project">
            <Link href={href} aria-label={`View ${project.title} case study`} className={`site-featured-media site-visual-${tone}`}>
              <div className="site-featured-screen">
                {image ? <MediaImage src={image} alt={`${project.title} screenshot`} fill sizes="(max-width: 720px) 86vw, 510px" /> : <Code size={36} aria-hidden="true" />}
              </div>
            </Link>
            <div className="site-featured-copy">
              <ProjectMeta project={project} index={index} />
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              {!!highlights.length && <CheckList entries={highlights} />}
              <div className="site-featured-footer">
                {!!project.techStack.length && <ul className="site-tags">{project.techStack.map((tool, index) => <li key={index}>{tool}</li>)}</ul>}
                <div className="site-featured-links">
                  <Link href={href} className="site-text-link">Case study <ArrowRight size={16} aria-hidden="true" /></Link>
                  {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live site <BrowserShare className="site-project-action-icon" size={15} aria-hidden="true" /></a>}
                  {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source <GitHub className="site-project-action-icon" size={15} aria-hidden="true" /></a>}
                </div>
              </div>
            </div>
          </article>;
        })}
      </div>
    </section>
  );
}
