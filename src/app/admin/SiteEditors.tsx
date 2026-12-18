import { deleteNote, deleteService, saveHomeDisplay, saveNote, savePortrait, saveService, saveSiteGroup } from "@/actions/admin";
import type { EngineeringNote } from "@/lib/engineering-notes";
import { editableHomeSections, homeSections, serviceIcons, siteGroups } from "@/lib/site-settings";
import type { Highlight, HomeSection, Service, SiteField, SiteGroup, SiteSettings } from "@/lib/site-settings";
import { AdminForm } from "./AdminForm";
import { DeleteRecord, Panel, RecordEditor } from "./ContentEditors";
import { Area, Field, ImageField, SelectField } from "./EditFields";

export function PortraitEditor({ portrait }: { portrait: string }) {
  return (
    <Panel id="portrait" title="Portfolio photo">
      <AdminForm label="Save portfolio photo" action={savePortrait} labelledBy="portrait-heading">
        <ImageField label="Portrait image" name="portrait" value={portrait} />
      </AdminForm>
    </Panel>
  );
}

export function SiteSettingsEditor({ site }: { site: SiteSettings }) {
  return (
    <Panel id="website" title="Website settings">
      {(Object.keys(siteGroups) as SiteGroup[]).map((group) => {
        const { title, fields } = siteGroups[group];
        const namedFields: Record<string, SiteField> = fields;
        const values: Record<string, string> = site[group];
        return (
          <RecordEditor key={group} title={title}>
            <AdminForm label={`Save ${title.toLowerCase()}`} action={saveSiteGroup.bind(null, group)}>
              {Object.entries(namedFields).map(([name, field]) => {
                if (group === "identity" && name === "portrait") return null;
                const props = { label: field.label, name, defaultValue: values[name], required: !field.optional };
                if (field.kind === "image") return <ImageField key={name} label={field.label} name={name} value={values[name]} />;
                if (field.kind === "select") return <SelectField key={name} {...props} options={field.options ?? []} />;
                if (field.kind === "area") return <Area key={name} {...props} rows={3} maxLength={field.max} />;
                return <Field key={name} {...props} type={field.kind === "email" ? "email" : field.kind === "url" ? "url" : field.kind === "phone" ? "tel" : "text"} maxLength={field.max ?? (field.kind === "url" || field.kind === "link" ? 2048 : 160)} />;
              })}
            </AdminForm>
          </RecordEditor>
        );
      })}
    </Panel>
  );
}

export function HomeDisplayEditor({ order, highlights }: { order: HomeSection[]; highlights: Highlight[] }) {
  return (
    <Panel id="home-layout" title="Homepage layout">
      <AdminForm label="Save homepage layout" action={saveHomeDisplay}>
        <p className="text-sm text-neutral-300">Choose the visible sections and set their order. The introduction stays at the top.</p>
        <div className="space-y-2">
          {editableHomeSections.map((section, index) => (
            <div key={section} className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3 rounded-lg border border-white/10 px-3 py-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={section} defaultChecked={order.includes(section)} className="size-4 accent-white" />{homeSections[section]}
              </label>
              <Field label={`${homeSections[section]} position`} name={`${section}Rank`} type="number" min={1} max={editableHomeSections.length} defaultValue={(order.includes(section) ? order.indexOf(section) : index) + 1} />
            </div>
          ))}
        </div>
        <h3 className="pt-3 font-semibold">Introduction highlights</h3>
        <p className="text-sm text-neutral-300">Leave a value blank to hide its highlight.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="space-y-2 rounded-lg border border-white/10 p-3">
              <Field label={`Highlight ${index + 1} value`} name={`highlightValue${index}`} defaultValue={highlights[index]?.value} maxLength={60} />
              <Field label="Label" name={`highlightLabel${index}`} defaultValue={highlights[index]?.label} maxLength={75} />
              <Field label="Caption" name={`highlightDetail${index}`} defaultValue={highlights[index]?.detail} maxLength={120} />
            </div>
          ))}
        </div>
      </AdminForm>
    </Panel>
  );
}

function ServiceForm({ service }: { service?: Service }) {
  return (
    <AdminForm label={service ? "Save service" : "Add service"} action={saveService.bind(null, service?.id ?? null)} resetOnSuccess={!service}>
      <Field label="Capability category" name="category" defaultValue={service?.category ?? ""} maxLength={40} placeholder="BACKEND" />
      <Field label="Service title" name="title" defaultValue={service?.title} maxLength={100} required />
      <Field label="Italic title accent" name="titleAccent" defaultValue={service?.titleAccent ?? ""} maxLength={100} placeholder="architecture." />
      <Area label="Service description" name="detail" defaultValue={service?.detail} maxLength={600} rows={3} required />
      <Area label="Capabilities (one per line)" name="capabilities" defaultValue={service?.capabilities?.join("\n")} maxLength={1600} rows={3} />
      <Field label="Technologies (comma separated)" name="tools" defaultValue={service?.tools?.join(", ")} maxLength={2000} />
      <SelectField label="Service icon" name="icon" options={serviceIcons} defaultValue={service?.icon ?? "interface"} />
    </AdminForm>
  );
}

export function ServicesEditor({ services }: { services: Service[] }) {
  return (
    <Panel id="services-editor" title="Services">
      <RecordEditor title="Add a service"><ServiceForm /></RecordEditor>
      {services.map((service) => (
        <RecordEditor key={service.id} title={service.title}>
          <ServiceForm service={service} />
          <DeleteRecord label="Delete service" action={deleteService.bind(null, service.id)} />
        </RecordEditor>
      ))}
    </Panel>
  );
}

function NoteForm({ note }: { note?: EngineeringNote }) {
  const body = note?.sections.map(({ heading, text }) => heading ? `# ${heading}\n${text}` : text).join("\n\n");
  return (
    <AdminForm label={note ? "Save note" : "Publish note"} action={saveNote.bind(null, note?.slug ?? null)} resetOnSuccess={!note}>
      <Field label="Note title" name="title" defaultValue={note?.title} maxLength={150} required />
      <Field label="Page slug" name="slug" defaultValue={note?.slug} placeholder="example-note" maxLength={100} required />
      <Field label="Topic" name="topic" defaultValue={note?.topic} maxLength={80} required />
      <Area label="Summary" name="description" defaultValue={note?.description} maxLength={500} rows={2} required />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Published date" name="publishedAt" type="date" defaultValue={note?.publishedAt ?? ""} />
        <Field label="Read time (minutes)" name="readMinutes" type="number" min={1} max={120} defaultValue={note?.readMinutes ?? ""} placeholder="Auto" />
        <Field label="Tags (comma separated)" name="tags" defaultValue={note?.tags?.join(", ") ?? ""} maxLength={400} placeholder="TypeScript, APIs" />
      </div>
      <Area label="Article" name="body" defaultValue={body} maxLength={16000} rows={9} required />
      <p className="text-xs text-neutral-400">Start a line with # and a space to add a section heading.</p>
    </AdminForm>
  );
}

export function NotesEditor({ notes }: { notes: EngineeringNote[] }) {
  return (
    <Panel id="notes-editor" title="Engineering notes">
      <RecordEditor title="Write a note"><NoteForm /></RecordEditor>
      {notes.map((note) => (
        <RecordEditor key={note.slug} title={note.title}>
          <NoteForm note={note} />
          <DeleteRecord label="Delete note" action={deleteNote.bind(null, note.slug)} />
        </RecordEditor>
      ))}
    </Panel>
  );
}
