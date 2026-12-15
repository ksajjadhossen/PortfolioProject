import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { EngineeringNote } from "@/lib/engineering-notes";

export function NoteList({ notes }: { notes: EngineeringNote[] }) {
  if (!notes.length) return <p className="site-muted">No notes have been published yet.</p>;
  return (
    <ul className="site-note-grid">
      {notes.map((note) => (
        <li key={note.slug}>
          <Link href={`/notes/${note.slug}`} className="site-note-card">
            <p className="site-label">{note.topic}</p>
            <h3>{note.title}</h3>
            <p>{note.description}</p>
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
