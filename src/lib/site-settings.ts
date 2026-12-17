export type SiteField = {
  label: string;
  initial: string;
  kind?: "text" | "area" | "email" | "phone" | "url" | "link" | "image" | "select";
  optional?: boolean;
  max?: number;
  options?: readonly string[];
};

export const siteGroups = {
  identity: {
    title: "Brand and contact details",
    fields: {
      firstName: { label: "First name", initial: "Sajjad", max: 48 },
      lastName: { label: "Last name", initial: "Hossen", max: 48 },
      mark: { label: "Logo initials", initial: "SH", max: 5 },
      logo: { label: "Logo image", initial: "", kind: "image", optional: true },
      portrait: { label: "Portrait image", initial: "/my-photo.jpg", kind: "image", optional: true },
      location: { label: "Location", initial: "Dhaka, Bangladesh", optional: true },
      email: { label: "Public email", initial: "ksajjadhossen07@gmail.com", kind: "email", optional: true },
      phone: { label: "Public phone", initial: "+880 1963-678826", kind: "phone", optional: true },
      github: { label: "GitHub URL", initial: "https://github.com/ksajjadhossen", kind: "url", optional: true },
      linkedin: { label: "LinkedIn URL", initial: "https://www.linkedin.com/in/ksajjadhossen/", kind: "url", optional: true },
    },
  },
  hero: {
    title: "Homepage introduction",
    fields: {
      bio: { label: "Introduction", initial: "I build full-stack web applications with reliable APIs, responsive interfaces, and the integrations that connect them.", kind: "area", max: 700 },
      photoCaption: { label: "Portrait role", initial: "Full-stack developer", optional: true },
      photoStatus: { label: "Portrait badge", initial: "Open to work", optional: true },
      primaryLabel: { label: "Main button label", initial: "Request a meeting", optional: true },
      primaryLink: { label: "Main button destination", initial: "/#Contact", kind: "link", optional: true },
      resumeLabel: { label: "Résumé button label", initial: "View résumé" },
      stackHeading: { label: "Technology heading", initial: "Core technologies" },
      stack: { label: "Technologies (comma separated)", initial: "Node.js, TypeScript, Express, MongoDB, Next.js, React", optional: true, max: 500 },
    },
  },
  navigation: {
    title: "Navigation labels",
    fields: {
      about: { label: "About link", initial: "About", optional: true },
      work: { label: "Projects link", initial: "Projects", optional: true },
      services: { label: "Services link", initial: "Services", optional: true },
      notes: { label: "Notes link", initial: "Notes", optional: true },
      contact: { label: "Contact button", initial: "Let’s talk", optional: true },
    },
  },
  sections: {
    title: "Section headings and copy",
    fields: {
      workHeading: { label: "Homepage projects heading", initial: "Live systems showcase" },
      workLink: { label: "Project archive link", initial: "All projects" },
      servicesLabel: { label: "Services label", initial: "Services", optional: true },
      servicesHeading: { label: "Services heading", initial: "What I build" },
      servicesIntro: { label: "Services introduction", initial: "From the data model to the interface, I work across the parts of a product that need to fit together.", kind: "area", optional: true, max: 600 },
      servicesLink: { label: "Services contact link", initial: "Discuss a project", optional: true },
      journeyLabel: { label: "Journey label", initial: "Experience & education", optional: true },
      journeyHeading: { label: "Journey heading", initial: "Journey" },
      notesHeading: { label: "Homepage notes heading", initial: "Engineering notes" },
      notesLink: { label: "Notes archive link", initial: "All notes" },
      vaultHeading: { label: "Vault heading", initial: "Future Goals Vault" },
      vaultIntro: { label: "Vault introduction", initial: "Enter the PIN to view the private roadmap.", optional: true },
      vaultButton: { label: "Vault unlock button", initial: "Unlock Roadmap" },
    },
  },
  pages: {
    title: "Page titles and footer",
    fields: {
      projectsHeading: { label: "Projects page heading", initial: "Projects" },
      projectsIntro: { label: "Projects page introduction", initial: "Explore the applications I’ve built, with screenshots, live demos, and source code where available.", kind: "area", optional: true, max: 600 },
      featuresHeading: { label: "Project features heading", initial: "What it does" },
      projectStackHeading: { label: "Project technology heading", initial: "Tech stack" },
      notesHeading: { label: "Notes archive heading", initial: "Engineering notes" },
      notesIntro: { label: "Notes archive introduction", initial: "Short explanations of the choices behind everyday application features.", kind: "area", optional: true, max: 600 },
      footerText: { label: "Footer line (defaults to location)", initial: "", optional: true },
      seoTitle: { label: "Browser title (defaults to name and role)", initial: "", optional: true },
      seoDescription: { label: "Search description", initial: "Projects, experience, and engineering notes from a full-stack software developer in Dhaka.", kind: "area", max: 350 },
    },
  },
  contact: {
    title: "Contact section",
    fields: {
      label: { label: "Section label", initial: "Contact", optional: true },
      heading: { label: "Contact heading", initial: "Let’s work together" },
      intro: { label: "Contact introduction", initial: "Tell me about the project, role, or problem you have in mind.", kind: "area", optional: true, max: 600 },
      formHeading: { label: "Form heading", initial: "Send an inquiry" },
      submitLabel: { label: "Submit button", initial: "Send message" },
      confirmation: { label: "Submission confirmation", initial: "Thanks, your message was received." },
    },
  },
  appearance: {
    title: "Appearance",
    fields: {
      accent: { label: "Accent palette", initial: "ochre", kind: "select", options: ["forest", "clay", "ochre"] },
      theme: { label: "Default theme", initial: "light", kind: "select", options: ["light", "dark", "system"] },
    },
  },
} as const satisfies Record<string, { title: string; fields: Record<string, SiteField> }>;

export type SiteGroup = keyof typeof siteGroups;
export type SiteSettings = { [G in SiteGroup]: { [F in keyof typeof siteGroups[G]["fields"]]: string } };
export type SiteOverrides = { [G in SiteGroup]?: Partial<SiteSettings[G]> };

export function settingsFor(overrides: SiteOverrides = {}): SiteSettings {
  const groups = Object.keys(siteGroups) as SiteGroup[];
  return Object.fromEntries(groups.map((group) => {
    const fields: Record<string, SiteField> = siteGroups[group].fields;
    const saved: Record<string, string | undefined> = overrides[group] ?? {};
    return [group, Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, saved[key] ?? field.initial]))];
  })) as SiteSettings;
}

export const homeSections = {
  work: "Selected work",
  services: "Services",
  journey: "Journey",
  notes: "Engineering notes",
  vault: "Future goals vault",
  contact: "Contact form",
};

export type HomeSection = keyof typeof homeSections;
export const defaultHomeOrder = Object.keys(homeSections) as HomeSection[];

export type Highlight = { value: string; label: string; detail: string };
export function defaultHighlights(projectCount: number): Highlight[] {
  return [
    { value: String(projectCount), label: "Portfolio projects", detail: "Explore the work and source code" },
    { value: "Full-stack", label: "Development", detail: "Interfaces, APIs, and data" },
    { value: "TypeScript", label: "Core language", detail: "Across the frontend and backend" },
    { value: "API-first", label: "Engineering focus", detail: "REST endpoints and integrations" },
  ];
}

export const serviceIcons = ["interface", "code", "database", "integration"] as const;
export type Service = { id: string; title: string; detail: string; icon: typeof serviceIcons[number] };
export const defaultServices: Service[] = [
  { id: "full-stack", title: "Full-stack applications", detail: "Bring an idea to a working web app with a responsive interface, a data layer, and the workflows that connect them.", icon: "interface" },
  { id: "backend", title: "Backend & APIs", detail: "Build REST endpoints, authentication, and integrations that the frontend can use with predictable inputs and responses.", icon: "code" },
  { id: "data", title: "Data & dashboards", detail: "Give teams a clear way to manage records, track activity, and make changes through purpose-built admin tools.", icon: "database" },
  { id: "integrations", title: "Product integrations", detail: "Connect payments, sign-in, and other services to the task the user is trying to finish.", icon: "integration" },
];
