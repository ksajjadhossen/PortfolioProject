import type { ReactNode } from "react";
import { deleteJourney, deleteProject, saveGoals, saveJourney, saveProfile, saveProject, saveVaultPin } from "@/actions/admin";
import type { Journey, Profile, Project } from "@/lib/portfolio-store";
import { coverTones, mediaFor, projectOrderNumber } from "@/lib/site-content";
import { AdminForm } from "./AdminForm";
import type { AdminAction } from "./AdminForm";
import { Area, Field, ImageField, SelectField } from "./EditFields";

export function Panel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="space-y-5 rounded-2xl border border-white/10 bg-neutral-900 p-5 sm:p-6">
      <h2 id={`${id}-heading`} className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function RecordEditor({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <details className="rounded-lg border border-white/10 bg-neutral-950/40">
      <summary className="cursor-pointer p-3 text-sm font-semibold text-white">
        {title}
        {description && <span className="mt-0.5 block pl-4 text-xs font-normal text-neutral-400">{description}</span>}
      </summary>
      <div className="space-y-4 border-t border-white/10 p-4">{children}</div>
    </details>
  );
}

export function DeleteRecord({ action, label }: { action: AdminAction; label: string }) {
  return (
    <details className="border-t border-white/10 pt-3">
      <summary className="cursor-pointer text-sm text-red-300">{label}</summary>
      <div className="mt-3">
        <AdminForm action={action} label="Confirm deletion" danger />
      </div>
    </details>
  );
}

function JourneyForm({ entry }: { entry?: Journey }) {
  return (
    <AdminForm action={saveJourney.bind(null, entry?.id ?? null)} label={entry ? "Save milestone" : "Add milestone"} resetOnSuccess={!entry}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" name="title" defaultValue={entry?.title} maxLength={160} required />
        <Field label="Organization" name="organization" defaultValue={entry?.organization} maxLength={160} required />
        <Field label="Period" name="period" defaultValue={entry?.period} maxLength={100} required />
        <Field label="Order" name="order" type="number" min={0} max={999999} step={1} defaultValue={entry?.order ?? 0} required />
        <Field label="Credential ID" name="credentialId" defaultValue={entry?.credentialId ?? ""} maxLength={200} />
        <Field label="Verification URL" name="verifyUrl" type="url" defaultValue={entry?.verifyUrl ?? ""} maxLength={2048} />
      </div>
      <Area label="Summary" name="summary" defaultValue={entry?.summary} maxLength={1000} rows={2} required />
      <Area label="Details" name="details" defaultValue={entry?.details ?? ""} maxLength={5000} rows={3} />
      <Field label="Tags (comma separated)" name="tags" defaultValue={entry?.tags.join(", ")} maxLength={2000} />
    </AdminForm>
  );
}

export function JourneyEditor({ entries }: { entries: Journey[] }) {
  return (
    <Panel id="journey" title="Journey">
      <RecordEditor title="Add milestone or certification"><JourneyForm /></RecordEditor>
      <div className="space-y-2">
        {entries.map((entry) => (
          <RecordEditor key={entry.id} title={entry.title} description={`${entry.organization} · ${entry.period}`}>
            <JourneyForm entry={entry} />
            <DeleteRecord action={deleteJourney.bind(null, entry.id)} label="Delete milestone" />
          </RecordEditor>
        ))}
        {entries.length === 0 && <p className="text-sm text-neutral-400">No milestones yet.</p>}
      </div>
    </Panel>
  );
}

function ProjectForm({ project, orderNumberDefault }: { project?: Project; orderNumberDefault: string }) {
  const cover = mediaFor(project);
  return (
    <AdminForm action={saveProject.bind(null, project?.id ?? null)} label={project ? "Save project" : "Add project"} resetOnSuccess={!project}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" name="title" defaultValue={project?.title} maxLength={160} required />
        <Field label="Order number" name="orderNumber" defaultValue={project?.orderNumber || orderNumberDefault} maxLength={20} placeholder="01" />
        <Field label="Status" name="status" defaultValue={project?.status ?? (project?.liveUrl ? "Live" : "")} maxLength={60} placeholder="Live, In Progress, Draft, Archived" />
        <Field label="Category" name="category" defaultValue={project?.category} maxLength={100} placeholder="SaaS, E-commerce, Web App" />
        <Field label="Year" name="year" defaultValue={project?.year ?? ""} maxLength={12} placeholder="2026" />
        <Field label="Live URL" name="liveUrl" type="url" defaultValue={project?.liveUrl ?? ""} maxLength={2048} />
        <Field label="GitHub URL" name="githubUrl" type="url" defaultValue={project?.githubUrl ?? ""} maxLength={2048} />
      </div>
      <Area label="Description" name="description" defaultValue={project?.description} maxLength={5000} rows={3} required />
      <Field label="Tech stack (comma separated)" name="techStack" defaultValue={project?.techStack.join(", ")} maxLength={2000} />
      <ImageField label="Project cover" name="image" value={cover.image} />
      <SelectField label="Cover tone" name="tone" options={coverTones} defaultValue={cover.tone} />
      <Area label="Case study highlights (one per line)" name="highlights" defaultValue={cover.highlights.join("\n")} maxLength={3000} rows={3} />
      <label className="flex min-h-9 items-center gap-2 text-sm text-neutral-200">
        <input type="checkbox" name="featured" defaultChecked={project?.featured} className="size-4 accent-white" />
        Featured project
      </label>
    </AdminForm>
  );
}

export function ProjectsEditor({ projects }: { projects: Project[] }) {
  return (
    <Panel id="projects" title="Projects">
      <RecordEditor title="Add a project"><ProjectForm orderNumberDefault={String(projects.length + 1).padStart(2, "0")} /></RecordEditor>
      <div className="space-y-2">
        {projects.map((project, index) => (
          <RecordEditor key={project.id} title={project.title} description={[project.category, project.year].filter(Boolean).join(" · ")}>
            <ProjectForm project={project} orderNumberDefault={projectOrderNumber(project, index)} />
            <DeleteRecord action={deleteProject.bind(null, project.id)} label="Delete project" />
          </RecordEditor>
        ))}
        {projects.length === 0 && <p className="text-sm text-neutral-400">No projects yet.</p>}
      </div>
    </Panel>
  );
}

export function ProfileEditor({ profile }: { profile: Profile }) {
  return (
    <Panel id="profile" title="Profile">
      <AdminForm action={saveProfile} label="Save profile">
        <Field label="Headline" name="headline" defaultValue={profile.headline} maxLength={160} required />
        <Field label="Status badge" name="statusBadge" defaultValue={profile.statusBadge} maxLength={100} required />
        <Field label="Resume URL" name="resumeUrl" type="url" defaultValue={profile.resumeUrl ?? ""} maxLength={2048} />
      </AdminForm>
    </Panel>
  );
}

export function VaultEditor({ goals, error }: { goals: string[]; error?: string }) {
  return (
    <Panel id="vault" title="Future goals vault">
      {error ? <p className="text-sm text-amber-200">{error}</p> : (
        <AdminForm action={saveGoals} label="Save goals">
          <Area label="Future goals (one per line)" name="goals" rows={5} defaultValue={goals.join("\n")} maxLength={9030} />
        </AdminForm>
      )}
      <RecordEditor title="Change unlock PIN" description="Use 4 to 12 digits">
        <AdminForm action={saveVaultPin} label="Change PIN" resetOnSuccess>
          <Field label="New PIN" name="newPin" type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{4,12}" maxLength={12} required />
          <Field label="Confirm PIN" name="confirmPin" type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{4,12}" maxLength={12} required />
        </AdminForm>
      </RecordEditor>
    </Panel>
  );
}
