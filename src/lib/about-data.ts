import "server-only";
import { AboutData } from "../../public/About.json.ts";
import { getPortfolioData } from "./portfolio-data";
import type { Project } from "./projects.schema";

/**
 * Where a project title links: its own site if it has one, otherwise the
 * UAT board that shows it (there's no per-project page yet).
 */
function linkFor(project: Project): string | undefined {
  if (project.url) return project.url;
  const code = project.objectives?.[0]?.code;
  if (code?.startsWith("RES")) return "/uat/boards/res";
  if (code?.startsWith("DMF")) return "/uat/boards/dmf";
  return undefined;
}

export type AboutPayload = {
  data: Record<string, unknown>;
  /** Project title → its site or board page, so the page can link them. */
  links: Map<string, string>;
};

export async function getAboutData(): Promise<AboutPayload> {
  const { projects } = await getPortfolioData();
  const links = new Map<string, string>();

  for (const project of projects) {
    const href = linkFor(project);
    if (href) links.set(project.title, href);
  }

  const pushed = projects
    .map((p) => p.github?.pushedAt)
    .filter((d): d is string => Boolean(d))
    .sort();

  return {
    links,
    data: {
      ...AboutData,
      projects: {
        total: projects.length,
        courses: new Set(projects.map((p) => p.course).filter(Boolean)).size,
        inProgress: projects
          .filter((p) => p.status === "in-progress")
          .map((p) => p.title),
        ...(pushed.length && { lastCommit: pushed.at(-1)!.slice(0, 10) }),
      },
    },
  };
}
