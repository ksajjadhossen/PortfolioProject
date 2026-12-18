import Link from "next/link";
import type { EngineeringNote } from "@/lib/engineering-notes";

function readTime(note: EngineeringNote) {
  if (note.readMinutes) return note.readMinutes;
  const words = [note.description, ...note.sections.map((section) => section.text)].join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function noteTags(note: EngineeringNote) {
  return [...new Set((note.tags?.length ? note.tags : [note.topic]).map((tag) => tag.trim().replace(/^#+/, "")).filter(Boolean))];
}

export function NoteList({ notes }: { notes: EngineeringNote[] }) {
  if (!notes.length) return <p className="site-muted">No notes have been published yet.</p>;
  return (
    <ul className="site-note-grid">
      {notes.map((note) => (
        <li key={note.slug}>
          <Link href={`/notes/${note.slug}`} className="site-note-card">
            <p className="site-note-meta">
              {note.publishedAt && <><time dateTime={note.publishedAt}>{new Date(`${note.publishedAt}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time><span aria-hidden="true">·</span></>}
              <span>{readTime(note)} min read</span>
            </p>
            <h3>{note.title}</h3>
            <p className="site-note-excerpt">{note.description}</p>
            <ul className="site-note-tags" aria-label="Article tags">
              {noteTags(note).map((tag) => <li key={tag}>#{tag.replace(/\s+/g, "")}</li>)}
            </ul>
          </Link>
        </li>
      ))}
    </ul>
  );
}
