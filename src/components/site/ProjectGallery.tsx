import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { Project } from "@/lib/portfolio-store";
import { mediaFor, projectUrl } from "@/lib/site-content";
import { MediaImage } from "./MediaImage";

export function ProjectVisual({ project, large = false }: { project: Project; large?: boolean }) {
  const media = mediaFor(project);

  return (
    <div className={`site-project-visual site-visual-${media.tone}${large ? " site-project-visual-large" : ""}`}>
      {media.image ? (
        <div className="site-project-screen">
          <MediaImage
            src={media.image}
            fill
            sizes={large ? "(max-width: 750px) 90vw, 1100px" : "(max-width: 700px) 90vw, (max-width: 1000px) 45vw, 390px"}
            alt={large ? `${project.title} interface` : ""}
          />
        </div>
      ) : <div className="site-project-placeholder" aria-hidden="true"><Layers3 size={42} strokeWidth={1.1} /></div>}
    </div>
  );
}

export function ProjectGallery({ projects }: { projects: Project[] }) {
  if (!projects.length) return <p className="site-muted">No projects are available in this collection.</p>;

  return (
    <ul className="site-project-grid">
      {projects.map((project) => (
        <li key={project.id}>
          <Link className="site-project-card" href={projectUrl(project.id)}>
            <ProjectVisual project={project} />
            <div className="site-project-card-text">
              <p className="site-label">{project.category}</p>
              <h3>{project.title}</h3>
              <p className="site-project-description">{project.description}</p>
              <span className="site-project-arrow" aria-hidden="true"><ArrowUpRight size={21} /></span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
