export const defaultProfile = {
  id: "main",
  headline: "Software Developer (Intern)",
  statusBadge: "Available for Work",
  resumeUrl: "https://drive.google.com/file/d/1MdyUrRiRkumMOOfjzMJ2EWfGdmcoJFzx/view?usp=sharing",
};

export const defaultJourney = [
  {
    id: "360elevate-internship",
    title: "Software Developer (Intern)",
    organization: "360Elevate",
    period: "Nov 2026 – Present",
    summary: "Focus on full-stack web development with Next.js, React, TypeScript, and Node.js, alongside WordPress and Elementor builds.",
    details: "Build API integrations and support production workflows across web applications and client projects.",
    tags: ["Experience"],
    order: 10,
  },
  {
    id: "dcsa",
    title: "Diploma in Computer Science and Application (DCSA)",
    organization: "Bangladesh Open University",
    period: "2024 – 2026",
    summary: "Final semester exams completed; awaiting final result.",
    details: "Coursework covered programming fundamentals, operating systems, databases, networking, digital systems, web basics, troubleshooting, and project work.",
    tags: ["C Programming", "Operating Systems", "DBMS", "Computer Networks", "Digital Systems", "Web Basics", "Troubleshooting", "Project Work"],
    order: 20,
  },
  {
    id: "engineering-workshop-experience",
    title: "Engineering Workshop Experience",
    organization: "Before Tech",
    period: "2016 – 2021",
    summary: "Worked as a mechanic and lathe machine operator at Ali Engineering Workshop (2016–2017) and Azmir Engineering Workshop (2019–2021). Precision machining taught me discipline, patience, root-cause troubleshooting, and calm under pressure.",
    details: null,
    tags: ["Precision", "Root-Cause Debugging", "Patience", "Pressure Handling", "Accountability", "Problem Solving"],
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
