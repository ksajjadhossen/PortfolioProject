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
      firstName: { label: "Given names", initial: "Khandaker Sajjad", max: 48 },
      lastName: { label: "Last name", initial: "Hossen", max: 48 },
      mark: { label: "Logo initials", initial: "SH", max: 5 },
      logo: { label: "Site logo", initial: "", kind: "image", optional: true },
      portrait: { label: "Profile picture", initial: "/my-photo.jpg", kind: "image", optional: true },
      location: { label: "Location", initial: "Mirpur, Dhaka, Bangladesh", optional: true },
      timezone: { label: "Timezone", initial: "UTC+6", optional: true },
      email: { label: "Public email", initial: "ksajjadhossen07@gmail.com", kind: "email", optional: true },
      phone: { label: "Public phone", initial: "+880 1963-678826", kind: "phone", optional: true },
      github: { label: "GitHub URL", initial: "https://github.com/ksajjadhossen", kind: "url", optional: true },
      linkedin: { label: "LinkedIn URL", initial: "https://www.linkedin.com/in/ksajjadhossen/", kind: "url", optional: true },
      x: { label: "X (Twitter) URL", initial: "", kind: "url", optional: true },
      devto: { label: "Dev.to URL", initial: "", kind: "url", optional: true },
      portfolio: { label: "Portfolio URL", initial: "https://ksajjadhossen.vercel.app/", kind: "url", optional: true },
    },
  },
  hero: {
    title: "Homepage introduction",
    fields: {
      bio: { label: "Introduction", initial: "At 360Elevate, I build full-stack applications with Next.js, React, TypeScript, and Node.js, alongside WordPress and Elementor sites. I also work on API integrations and production workflows.", kind: "area", max: 700 },
      specialty: { label: "Specialty (shown beside the headline)", initial: "Full-stack Web Developer", optional: true },
      photoCaption: { label: "Portrait role", initial: "Software Developer Intern", optional: true },
      photoStatus: { label: "Portrait badge", initial: "Open to work", optional: true },
      primaryLabel: { label: "Main button label", initial: "Start a conversation", optional: true },
      primaryLink: { label: "Main button destination", initial: "/#Contact", kind: "link", optional: true },
      resumeLabel: { label: "Resume button label", initial: "View Resume" },
      stackHeading: { label: "Technology heading", initial: "Core technologies" },
      stack: { label: "Technologies (comma separated)", initial: "React, Next.js, TypeScript, Node.js, WordPress, Elementor", optional: true, max: 500 },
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
      workHeading: { label: "Showcase label", initial: "Project showcase" },
      workLink: { label: "Project archive link", initial: "All projects" },
      featuredLabel: { label: "Featured projects label", initial: "Selected work", optional: true },
      featuredHeading: { label: "Featured projects heading", initial: "Applications built" },
      featuredAccent: { label: "Featured projects heading accent", initial: "for everyday use.", optional: true },
      featuredIntro: { label: "Featured projects introduction", initial: "Explore the interfaces, workflows, and technical decisions behind a few of my projects.", kind: "area", optional: true, max: 600 },
      servicesLabel: { label: "Services label", initial: "WHAT I DELIVER", optional: true },
      servicesHeading: { label: "Services heading", initial: "Backend capabilities that scale" },
      servicesAccent: { label: "Services heading accent", initial: "with your product.", optional: true },
      servicesIntro: { label: "Services introduction", initial: "I design dependable backend systems, tune data access around real workloads, and ship integrations with clear failure handling.", kind: "area", optional: true, max: 600 },
      servicesLink: { label: "Services contact link", initial: "Discuss a project", optional: true },
      skillsLabel: { label: "Skills label", initial: "CORE TECHNICAL INVENTORY", optional: true },
      skillsHeading: { label: "Skills heading", initial: "The tools I reach for" },
      skillsAccent: { label: "Skills heading accent", initial: "when reliability matters.", optional: true },
      skillsIntro: { label: "Skills introduction", initial: "A full-stack JavaScript and TypeScript toolkit spanning Next.js, Node.js, MongoDB and PostgreSQL, Linux workflows, and WordPress with Elementor.", kind: "area", optional: true, max: 600 },
      skillsFrontend: { label: "Frontend skills (comma separated)", initial: "React, Next.js, TypeScript, Tailwind CSS, Redux Toolkit, RTK Query, React Hook Form, Framer Motion", optional: true, max: 500 },
      skillsBackend: { label: "Backend skills (comma separated)", initial: "Node.js, Express.js, REST API design, JWT / OAuth, Stripe", optional: true, max: 500 },
      skillsData: { label: "Database skills (comma separated)", initial: "MongoDB, Mongoose, PostgreSQL, Prisma, Redis, SQL", optional: true, max: 500 },
      skillsCms: { label: "CMS skills (comma separated)", initial: "WordPress, Elementor", optional: true, max: 500 },
      skillsTooling: { label: "Workflow tools (comma separated)", initial: "Git / GitHub, GitHub Actions, Vercel, Linux, VS Code, Postman, Figma, MongoDB Compass", optional: true, max: 500 },
      journeyLabel: { label: "Journey label", initial: "Experience & education", optional: true },
      journeyHeading: { label: "About heading", initial: "About me" },
      aboutBio: { label: "About biography", initial: "I am Khandaker Sajjad Hossen, a Software Developer Intern at 360Elevate in Mirpur, Dhaka. I focus on dependable web experiences, clear API contracts, and maintainable integrations.", kind: "area", optional: true, max: 900 },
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
      footerText: { label: "Footer description", initial: "Full-stack development, WordPress/Elementor builds, and API integrations.", optional: true },
      seoTitle: { label: "Browser title (defaults to name and role)", initial: "", optional: true },
      seoDescription: { label: "Search description", initial: "Portfolio of Khandaker Sajjad Hossen, a Software Developer Intern at 360Elevate in Mirpur, Dhaka, Bangladesh.", kind: "area", max: 350 },
    },
  },
  contact: {
    title: "Contact section",
    fields: {
      label: { label: "Section label", initial: "Contact", optional: true },
      heading: { label: "Contact heading", initial: "Let’s work together" },
      headingAccent: { label: "Contact heading accent", initial: "on your next project.", optional: true },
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
export const editableHomeSections = (Object.keys(homeSections) as HomeSection[]).filter((section) => section !== "journey");
export const defaultHomeOrder = editableHomeSections.filter((section) => section !== "vault");

export type Highlight = { value: string; label: string; detail: string };
export function defaultHighlights(): Highlight[] {
  return [
    { value: "5+", label: "Live web apps", detail: "Next.js, React & full-stack builds" },
    { value: "Nov 2026", label: "Software Developer Intern", detail: "360Elevate · Present" },
    { value: "100%", label: "TypeScript & Zod", detail: "Strict types and input validation" },
    { value: "Full-stack", label: "End-to-end flow", detail: "UI, auth, databases & deployment" },
  ];
}

export const serviceIcons = ["interface", "code", "database", "integration"] as const;
export type Service = { id: string; title: string; titleAccent?: string; category?: string; detail: string; icon: typeof serviceIcons[number]; capabilities?: string[]; tools?: string[] };
export const defaultServices: Service[] = [
  { id: "backend", category: "BACKEND", title: "API design &", titleAccent: "architecture.", detail: "REST APIs that age well — strict route boundaries, predictable error envelopes, and a shape the frontend can actually trust. I build with Node.js, Express, and TypeScript, and I leave behind documentation your future self will thank you for.", icon: "code", capabilities: ["Express + TypeScript service scaffolds with layered architecture", "Authentication, authorization, and JWT/session flows", "Versioned, consistent error envelopes and response contracts", "OpenAPI / Postman documentation for every shipped endpoint"], tools: ["Node.js", "Express", "TypeScript", "JWT", "REST"] },
  { id: "data", category: "DATA", title: "Database design", titleAccent: "& modelling.", detail: "Schemas that work hard so the rest of the code doesn't have to. I model MongoDB collections around real access patterns, lean on Mongoose hooks for invariants, and add the indexes that actually move the needle in production.", icon: "database", capabilities: ["MongoDB schema design tuned to your read / write patterns", "Mongoose models, virtuals, and pre/post hooks", "Index strategy and query review for hot paths", "Migration scripts and seed data for safe rollouts"], tools: ["MongoDB", "Mongoose", "Aggregations", "Indexing"] },
  { id: "integrations", category: "INTEGRATIONS", title: "Third-party", titleAccent: "plumbing.", detail: "The unglamorous middle of the stack — payments, file storage, email, OAuth — wired up properly. I handle webhooks, retries, and idempotency so the integrations stay quiet long after launch.", icon: "integration", capabilities: ["Stripe checkout, subscriptions, and webhook handling", "Cloudinary / S3 media pipelines with signed uploads", "Email and notification flows (transactional, OTP, magic-link)", "OAuth and SSO with sensible session and refresh strategies"], tools: ["Stripe", "Cloudinary", "Resend", "OAuth", "Webhooks"] },
  { id: "quality", category: "QUALITY", title: "Type-safe", titleAccent: "boundaries.", detail: "I'm a believer in strict validation at the route boundary. Zod schemas guard every input, types flow end-to-end, and the API contract becomes something the team can rely on instead of guess at.", icon: "code", capabilities: ["Zod schemas for every request body, query, and param", "Shared types / contracts between API and clients", "Refactors that tighten existing endpoints without breaking them", "PR-ready code review with notes you can learn from"], tools: ["TypeScript", "Zod", "REST contracts", "Code review"] },
];
