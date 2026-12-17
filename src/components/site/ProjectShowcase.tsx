"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { FocusEvent, PointerEvent } from "react";
import { ArrowUpRight, Box, LayoutGrid, Layers3, Pause, Play } from "lucide-react";
import type { Project } from "@/lib/portfolio-store";
import { mediaFor, projectUrl } from "@/lib/site-content";
import { MediaImage } from "./MediaImage";

type Mode = "canvas" | "prism";

type Marquee = {
  animation: Animation;
  phase: number;
  duration: number;
  delay: number;
  distance: number;
};

type Drag = {
  pointer: number;
  x: number;
  y: number;
  left: number;
  marquees: Marquee[] | null;
};

function readMarquee(track: Element): Marquee[] {
  const animation = track.getAnimations()[0];
  const timing = animation?.effect?.getTiming();
  if (typeof animation?.currentTime !== "number" || typeof timing?.duration !== "number") return [];

  const delay = timing.delay ?? 0;
  return [{
    animation,
    phase: animation.currentTime - delay,
    duration: timing.duration,
    delay,
    distance: (track as HTMLElement).offsetHeight / 2,
  }];
}

function seekMarquee(marquee: Marquee, phase: number) {
  const { animation, duration, delay } = marquee;
  const wrapped = ((phase % duration) + duration) % duration;
  animation.currentTime = wrapped + delay + duration;
}

function ProjectCard({ project, duplicate }: { project: Project; duplicate: boolean }) {
  const { image } = mediaFor(project);
  return (
    <li aria-hidden={duplicate || undefined}>
      <Link
        className="site-showcase-tile"
        href={projectUrl(project.id)}
        draggable={false}
        prefetch={false}
        tabIndex={duplicate ? -1 : undefined}
      >
        {image ? (
          <MediaImage src={image} fill sizes="(max-width: 600px) 76vw, (max-width: 1000px) 42vw, 320px" alt="" draggable={false} />
        ) : <Layers3 size={38} aria-hidden="true" />}
        <span className={image ? "site-showcase-caption" : "site-showcase-caption site-showcase-caption-visible"}>
          <strong>{project.title}</strong>
          <span className="site-showcase-arrow"><ArrowUpRight size={15} aria-hidden="true" /></span>
        </span>
      </Link>
    </li>
  );
}

export function ProjectShowcase({ projects, heading, archiveLabel }: { projects: Project[]; heading: string; archiveLabel: string }) {
  const viewportId = useId();
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [mode, setMode] = useState<Mode>("canvas");
  const [motion, setMotion] = useState<"play" | "pause">();
  const [reducedMotion, setReducedMotion] = useState(false);
  const multiple = projects.length > 1;
  const playing = motion ? motion === "play" : !reducedMotion;
  const primaryColumns = projects.length > 9 ? 4 : Math.min(projects.length, 3);
  const columns = Array.from({ length: multiple ? 4 : projects.length }, (_, column) => {
    const assigned = projects.filter((_, index) => index % primaryColumns === column);
    const remaining = projects.filter((project) => !assigned.includes(project));
    const start = column % (remaining.length || 1);
    const ordered = [...assigned, ...remaining.slice(start), ...remaining.slice(0, start)];
    const count = multiple ? Math.max(3, assigned.length) : 1;
    const cards = Array.from({ length: count }, (_, index) => ordered[index % ordered.length]);
    return { cards, accessibleCount: assigned.length };
  });

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!multiple || !event.isPrimary) return;
    suppressClick.current = false;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: event.currentTarget.scrollLeft,
      marquees: null,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;

    const area = event.currentTarget;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.marquees) {
      if (Math.hypot(dx, dy) < 6) return;
      if (event.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx)) return;

      area.dataset.dragging = "";
      area.setPointerCapture(event.pointerId);
      gesture.marquees = Array.from(area.querySelectorAll(".site-showcase-track")).flatMap(readMarquee);
      suppressClick.current = true;
    }

    event.preventDefault();
    area.scrollLeft = gesture.left - dx;
    for (const marquee of gesture.marquees) {
      seekMarquee(marquee, marquee.phase - dy * marquee.duration / marquee.distance);
    }
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function revealFocusedCard(event: FocusEvent<HTMLDivElement>) {
    const tile = event.target;
    const track = tile.closest(".site-showcase-track");
    if (!track || !tile.matches(":focus-visible")) return;

    const [marquee] = readMarquee(track);
    if (!marquee) return;
    const viewport = event.currentTarget;
    const area = viewport.getBoundingClientRect();
    const card = tile.getBoundingClientRect();
    if (card.left < area.left + 12) viewport.scrollLeft += card.left - area.left - 12;
    else if (card.right > area.right - 12) viewport.scrollLeft += card.right - area.right + 12;

    if (card.top < area.top + 18 || card.bottom > area.bottom - 18) {
      const top = card.top - track.getBoundingClientRect().top;
      seekMarquee(marquee, Math.max(0, top - 28) * marquee.duration / marquee.distance);
    }
  }

  return (
    <section className="site-container site-section site-showcase" id="Projects" aria-labelledby="work-heading">
      <div className="site-showcase-header">
        <h2 id="work-heading" className="site-label site-showcase-title">{heading}</h2>
        <div className="site-showcase-toolbar">
          {multiple && (
            <div className="site-showcase-modes" role="group" aria-label="Showcase view">
              <button type="button" aria-pressed={mode === "prism"} aria-controls={viewportId} onClick={() => setMode("prism")}>
                <Box size={11} aria-hidden="true" /> Prism
              </button>
              <button type="button" aria-pressed={mode === "canvas"} aria-controls={viewportId} onClick={() => setMode("canvas")}>
                <LayoutGrid size={11} aria-hidden="true" /> Canvas
              </button>
            </div>
          )}
          {multiple && (
            <span className="site-showcase-hint">
              Drag to explore <span aria-hidden="true">•</span> Hover to preview
            </span>
          )}
          <Link className="site-text-link site-showcase-archive" href="/projects">
            {archiveLabel} ({projects.length}) <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {!projects.length ? <p className="site-muted">No projects are available in this collection.</p> : (
        <div className="site-showcase-frame" data-view={mode} data-motion={motion} data-single={!multiple || undefined}>
          <div
            id={viewportId}
            className="site-showcase-viewport"
            role="group"
            aria-label="Project previews"
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerLeave={(event) => { if (!drag.current?.marquees) endDrag(event); }}
            onPointerCancel={endDrag}
            onLostPointerCapture={(event) => { if (event.target === event.currentTarget) endDrag(event); }}
            onFocusCapture={revealFocusedCard}
            onClickCapture={(event) => {
              if (!suppressClick.current || event.detail === 0) return;
              suppressClick.current = false;
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <div className="site-showcase-lanes">
              {columns.map(({ cards, accessibleCount }, column) => (
                <div className="site-showcase-column" key={column}>
                  <div className="site-showcase-track">
                    {Array.from({ length: multiple ? 2 : 1 }, (_, copy) => (
                      <ul className="site-showcase-sequence" key={copy} aria-hidden={copy > 0 || !accessibleCount || undefined}>
                        {cards.map((project, index) => (
                          <ProjectCard key={index} project={project} duplicate={copy > 0 || index >= accessibleCount} />
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {multiple && (
            <button
              className="site-showcase-motion"
              type="button"
              aria-label={playing ? "Pause showcase animation" : "Play showcase animation"}
              aria-controls={viewportId}
              onClick={() => setMotion(playing ? "pause" : "play")}
            >
              {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
