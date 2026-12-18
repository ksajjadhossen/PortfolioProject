import type { Project } from "./portfolio-store";

export const coverTones = ["mint", "lavender", "peach"] as const;

const projectMedia: Record<string, { image: string; tone: NonNullable<Project["tone"]>; highlights: string[] }> = {
  "01-formcraft": {
    image: "/formcraft.png",
    tone: "lavender",
    highlights: ["Generate interactive forms from a natural-language prompt", "Configure fields dynamically and manage incoming responses", "Handle sign-in with Clerk and paid plans with Stripe"],
  },
  "02-nextgear": {
    image: "/nextGear.png",
    tone: "peach",
    highlights: ["Browse a storefront built with the Next.js App Router", "Use role-based permissions to control dashboard access", "Manage catalog records through the admin dashboard"],
  },
  "03-taskflow": {
    image: "/taskflow.png",
    tone: "mint",
    highlights: ["Move tasks through five stages on a drag-and-drop board", "Synchronize board changes across tabs with BroadcastChannel", "Undo and redo changes and import or export the board as JSON"],
  },
};

export function mediaFor(project?: Project) {
  const defaults = project && Object.hasOwn(projectMedia, project.id) ? projectMedia[project.id] : undefined;
  return {
    image: project?.image ?? defaults?.image ?? "",
    tone: project?.tone ?? defaults?.tone ?? "mint",
    highlights: project?.highlights ?? defaults?.highlights ?? [],
  };
}

export function projectUrl(id: string) {
  return `/projects/${encodeURIComponent(id)}`;
}

export function projectOrderNumber(project: Pick<Project, "id" | "orderNumber">, index: number) {
  const saved = project.orderNumber?.trim();
  const legacy = /^(\d+)(?:-|$)/.exec(project.id)?.[1];
  const value = saved || legacy || String(index + 1);
  return /^\d+$/.test(value) ? value.padStart(2, "0") : value;
}
