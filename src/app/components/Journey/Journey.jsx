import { Calendar, GraduationCap } from "lucide-react";

export default function Journey({ entries }) {
  if (entries.length === 0) return null;

  return (
    <section id="education" aria-labelledby="journey-heading" className="bg-[#1B1B1B] py-20 px-6 text-white">
      <div className="mx-auto max-w-3xl">
        <h2 id="journey-heading" className="mb-12 text-center text-3xl font-bold tracking-tight lg:text-4xl">Journey</h2>
        <ol className="space-y-4">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-white/10 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-white/5 p-2.5 text-neutral-300">
                    <GraduationCap aria-hidden="true" className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{entry.title}</h3>
                    <p className="text-sm text-neutral-400">{entry.organization}</p>
                  </div>
                </div>
                <p className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-neutral-300">
                  <Calendar aria-hidden="true" className="size-3.5" />
                  {entry.period}
                </p>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-neutral-300">{entry.summary}</p>
              {entry.details && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-400">{entry.details}</p>}
              {(entry.credentialId || entry.verifyUrl) && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {entry.credentialId && <p className="text-neutral-400">Credential ID {entry.credentialId}</p>}
                  {entry.verifyUrl && <a href={entry.verifyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Verify credential</a>}
                </div>
              )}
              {entry.tags.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {entry.tags.map((tag) => <li key={tag} className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-neutral-300">{tag}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
