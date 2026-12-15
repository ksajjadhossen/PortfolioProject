"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Images, LayoutGrid, Layers3, Pause, Play } from "lucide-react";
import type { Project } from "@/lib/portfolio-store";
import { mediaFor, projectUrl } from "@/lib/site-content";
import { MediaImage } from "./MediaImage";

type Mode = "mosaic" | "gallery";
type Axis = "x" | "y";
type Point = { x: number; y: number };
const driftSpeed = { x: 20, y: 15 };

function driftOnAxis(position: number, limit: number, travel: number, direction: number) {
  const offset = Math.max(0, Math.min(limit, position + travel * direction));
  return { offset, direction: offset === 0 ? 1 : offset === limit ? -1 : direction };
}

export function ProjectShowcase({ projects, heading, archiveLabel }: { projects: Project[]; heading: string; archiveLabel: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const direction = useRef<Point>({ x: 1, y: 1 });
  const drag = useRef<{ pointer: number; origin: Point; scroll: Point; active: boolean } | null>(null);
  const suppressClick = useRef(false);
  const viewportId = useId();
  const [mode, setMode] = useState<Mode>("mosaic");
  const [reduced, setReduced] = useState(true);
  const [preference, setPreference] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const hasProjects = projects.length > 0;
  const multiple = projects.length > 1;
  const playing = multiple && (preference ?? !reduced);
  const columns = multiple ? Math.ceil(Math.sqrt(projects.length)) : 1;
  const cells: (Project | null)[] = projects.length === 2 ? [projects[0], null, null, projects[1]] : [...projects];
  while (cells.length % columns) cells.push(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    const area = viewport.current;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (area) observer.observe(area);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, [hasProjects]);

  useEffect(() => {
    const area = viewport.current;
    if (!area || !playing || !visible || hovered || dragging) return;

    let frame = 0;
    let previous: number | undefined;
    let position = { x: area.scrollLeft, y: area.scrollTop };

    function move(now: number) {
      if (!area) return;
      if (previous !== undefined) {
        const seconds = Math.min(now - previous, 50) / 1000;
        const x = driftOnAxis(position.x, area.scrollWidth - area.clientWidth, seconds * driftSpeed.x, direction.current.x);
        const y = driftOnAxis(position.y, area.scrollHeight - area.clientHeight, seconds * driftSpeed.y, direction.current.y);
        position = { x: x.offset, y: y.offset };
        direction.current = { x: x.direction, y: y.direction };
        area.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
      }
      previous = now;
      frame = requestAnimationFrame(move);
    }

    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [dragging, hovered, mode, playing, visible]);

  function changeMode(next: Mode) {
    if (next === mode) return;
    direction.current = { x: 1, y: 1 };
    viewport.current?.scrollTo({ left: 0, top: 0, behavior: "instant" });
    setMode(next);
  }

  function step(axis: Axis, by: -1 | 1) {
    const area = viewport.current;
    const items = track.current?.children;
    if (!area || !items?.length) return;
    setPreference(false);

    const offset = axis === "x" ? "offsetLeft" : "offsetTop";
    const start = (items[0] as HTMLElement)[offset];
    const offsets = Array.from(items, (item) => (item as HTMLElement)[offset] - start).sort((a, b) => a - b);
    const end = axis === "x" ? area.scrollWidth - area.clientWidth : area.scrollHeight - area.clientHeight;
    const current = axis === "x" ? area.scrollLeft : area.scrollTop;
    const target = by === 1
      ? (current >= end - 2 ? 0 : Math.min(end, offsets.find((offset) => offset > current + 2) ?? end))
      : (current <= 2 ? end : (offsets.findLast((offset) => offset < current - 2) ?? 0));

    area.scrollTo({ [axis === "x" ? "left" : "top"]: target, behavior: reduced ? "instant" : "smooth" });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!multiple || !event.isPrimary) return;
    suppressClick.current = false;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.pointerType !== "mouse") setPreference(false);
    drag.current = {
      pointer: event.pointerId,
      origin: { x: event.clientX, y: event.clientY },
      scroll: { x: event.currentTarget.scrollLeft, y: event.currentTarget.scrollTop },
      active: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const dx = event.clientX - gesture.origin.x;
    const dy = event.clientY - gesture.origin.y;
    if (!gesture.active && Math.hypot(dx, dy) < 6) return;
    if (!gesture.active) {
      gesture.active = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setPreference(false);
      setDragging(true);
    }
    event.preventDefault();
    event.currentTarget.scrollTo({ left: gesture.scroll.x - dx, top: gesture.scroll.y - dy, behavior: "instant" });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  return (
    <section className="site-container site-section site-showcase" id="Projects" aria-labelledby="work-heading">
      <div className="site-showcase-header">
        <h2 id="work-heading" className="site-label site-showcase-title">{heading}</h2>
        <div className="site-showcase-toolbar">
          {multiple && <>
            <div className="site-showcase-modes" role="group" aria-label="Showcase view">
              <button type="button" aria-pressed={mode === "mosaic"} onClick={() => changeMode("mosaic")}><LayoutGrid size={14} aria-hidden="true" /> Mosaic</button>
              <button type="button" aria-pressed={mode === "gallery"} onClick={() => changeMode("gallery")}><Images size={14} aria-hidden="true" /> Gallery</button>
            </div>
            <div className="site-showcase-controls" role="group" aria-label="Showcase controls">
              <button type="button" aria-label={playing ? "Pause showcase" : "Play showcase"} aria-controls={viewportId} onClick={() => setPreference(!playing)}>
                {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              </button>
              <button type="button" aria-label="Pan left" aria-controls={viewportId} onClick={() => step("x", -1)}><ChevronLeft size={17} aria-hidden="true" /></button>
              <button type="button" aria-label="Pan right" aria-controls={viewportId} onClick={() => step("x", 1)}><ChevronRight size={17} aria-hidden="true" /></button>
              <button type="button" aria-label="Pan up" aria-controls={viewportId} onClick={() => step("y", -1)}><ChevronUp size={17} aria-hidden="true" /></button>
              <button type="button" aria-label="Pan down" aria-controls={viewportId} onClick={() => step("y", 1)}><ChevronDown size={17} aria-hidden="true" /></button>
            </div>
            <span className="site-showcase-hint">Drag in any direction</span>
          </>}
          <Link className="site-text-link site-showcase-archive" href="/projects">{archiveLabel} ({projects.length}) <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      {!projects.length ? <p className="site-muted">No projects are available in this collection.</p> : (
        <div className="site-showcase-frame" data-view={mode} data-count={Math.min(5, projects.length)}>
          <div
            id={viewportId}
            className="site-showcase-viewport"
              role="group"
              aria-label="Project wall"
              tabIndex={multiple ? 0 : undefined}
            ref={viewport}
            data-dragging={dragging || undefined}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
              onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); if (!drag.current?.active) endDrag(event); }}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={(event) => { if (event.target === event.currentTarget) endDrag(event); }}
            onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) setPreference(false); }}
              onWheel={(event) => { if (event.deltaX || event.deltaY) setPreference(false); }}
            onClickCapture={(event) => {
                if (!suppressClick.current || event.detail === 0) return;
              event.preventDefault();
              event.stopPropagation();
              suppressClick.current = false;
            }}
          >
            <ul className="site-showcase-track" ref={track} style={{ gridTemplateColumns: `repeat(${columns}, var(--showcase-card))` }}>
              {cells.map((project, index) => {
                const media = mediaFor(project ?? projects[index % projects.length]);
                const image = media.image ? <MediaImage src={media.image} fill sizes="(max-width: 600px) 78vw, (max-width: 1100px) 58vw, 640px" alt="" draggable={false} /> : <Layers3 size={38} aria-hidden="true" />;

                return (
                  <li className="site-showcase-slide" data-staggered={index % columns % 2 === 1 || undefined} key={project?.id ?? `preview-${index}`} aria-hidden={!project || undefined}>
                    {project ? <Link className="site-showcase-tile" href={projectUrl(project.id)} draggable={false}>
                      {image}
                      <span className={`site-showcase-caption${media.image ? "" : " site-showcase-caption-visible"}`}>
                        <span><strong>{project.title}</strong><small>{project.category}</small></span>
                        <ArrowUpRight size={19} aria-hidden="true" />
                      </span>
                    </Link> : <div className="site-showcase-tile site-showcase-detail">{image}</div>}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
