export const defaultProfile = {
  id: "main",
  headline: "Software Developer",
  statusBadge: "Available for Work",
  resumeUrl: "https://drive.google.com/file/d/1MdyUrRiRkumMOOfjzMJ2EWfGdmcoJFzx/view?usp=sharing",
};

export const defaultJourney = [
  {
    id: "developerlook",
    title: "Jr. Fullstack Developer",
    organization: "DeveloperLook",
    period: "Jan 2025 - Present",
    summary: "Primarily focused on backend development and API integration while also contributing to frontend features.",
    details: "Responsible for designing and maintaining scalable APIs, integrating third-party services, and ensuring seamless data flow between frontend and backend systems.",
    tags: ["Experience"],
    order: 10,
  },
  {
    id: "dcsa",
    title: "Diploma in Computer Science and Application (DCSA)",
    organization: "Bangladesh Open University",
    period: "Running",
    summary: "Science group. In progress.",
    tags: ["Education"],
    order: 20,
  },
  {
    id: "hsc",
    title: "Higher Secondary Certificate (HSC)",
    organization: "Kapasia College",
    period: "2020 - 2022",
    summary: "Arts group. GPA 3.50 out of 5.00.",
    tags: ["Education"],
    order: 30,
  },
];

export const defaultProjects = [
  {
    id: "01-formcraft",
    title: "Formcraft AI",
    category: "SaaS",
    description: "Enterprise-grade, full-stack AI-driven SaaS platform for instant interactive form generation using natural language processing, dynamic field configuration, and real-time response management.",
    liveUrl: "https://formcraft-ai-k.vercel.app/",
    githubUrl: "https://github.com/ksajjadhossen/formcraft-ai",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB", "Clerk", "Stripe"],
    featured: true,
  },
  {
    id: "02-nextgear",
    title: "Next Gear",
    category: "E-commerce",
    description: "Premium full-stack e-commerce platform built with Next.js 15 App Router, featuring secure Clerk Authentication, Role-Based Access Control (RBAC), and an authorized Admin Dashboard with real-time CRUD controls.",
    liveUrl: "https://next-gear-iota.vercel.app/",
    githubUrl: "https://github.com/ksajjadhossen/NextGear",
    techStack: ["Next.js 15", "Tailwind CSS", "MongoDB", "Mongoose", "Firebase"],
    featured: true,
  },
  {
    id: "03-taskflow",
    title: "/TaskFlow",
    category: "Productivity",
    description: "High-performance, production-ready Kanban task management board featuring a smooth 5-stage drag-and-drop workflow, multi-tab synchronization via BroadcastChannel API, and advanced undo/redo history.",
    liveUrl: "https://taskflow-personal-app.vercel.app/",
    githubUrl: "https://github.com/ksajjadhossen/taskflow",
    techStack: ["Next.js 14", "Tailwind CSS", "BroadcastChannel API"],
    featured: true,
  },
];
