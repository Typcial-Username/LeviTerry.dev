import "server-only";
import { z } from "zod";
import { ProjectsSchema, type Project } from "./projects.schema";
import snapshot from "../data/projects.snapshot.json";

// Projects come from the portfolio-data repo's built dist/projects.json.
// A copy is bundled as a fallback so a GitHub outage or a bad push never
// takes the portfolio down in production.
//
//   PORTFOLIO_DATA_URL     override the source (e.g. a branch's raw URL)
//   PORTFOLIO_DATA_SOURCE  "snapshot" to skip the fetch entirely

export const PORTFOLIO_DATA_URL =
  process.env.PORTFOLIO_DATA_URL ??
  "https://raw.githubusercontent.com/Typcial-Username/portfolio-data/refs/heads/main/dist/projects.json";

/** Seconds between refetches. */
export const PORTFOLIO_REVALIDATE = 3600;
/** Tag for on-demand revalidation. */
export const PORTFOLIO_TAG = "portfolio-projects";

export type IncomingProjectsSchema = z.infer<typeof ProjectsSchema>;

function parse(data: unknown, source: string): IncomingProjectsSchema {
  const result = ProjectsSchema.safeParse(data);
  if (!result.success) {
    console.error(
      `[portfolio-data] ${source} failed validation:`,
      z.flattenError(result.error)
    );
    throw new Error(`Invalid projects data from ${source}`);
  }
  return result.data;
}

/** Private projects never leave the server. */
function publicOnly(data: IncomingProjectsSchema): IncomingProjectsSchema {
  return {
    projects: data.projects.filter((p) => p.visibility !== "private"),
  };
}

async function fetchRemote(): Promise<IncomingProjectsSchema> {
  const res = await fetch(PORTFOLIO_DATA_URL, {
    next: { revalidate: PORTFOLIO_REVALIDATE, tags: [PORTFOLIO_TAG] },
  });
  if (!res.ok) {
    throw new Error(`Fetching projects failed: HTTP ${res.status}`);
  }
  // raw.githubusercontent serves text/plain, so parse the text ourselves.
  return parse(JSON.parse(await res.text()), PORTFOLIO_DATA_URL);
}

export async function getPortfolioData(): Promise<IncomingProjectsSchema> {
  if (process.env.PORTFOLIO_DATA_SOURCE === "snapshot") {
    return publicOnly(parse(snapshot, "bundled snapshot"));
  }

  try {
    return publicOnly(await fetchRemote());
  } catch (error) {
    // Loud in development so broken data gets fixed; quiet fallback in prod.
    if (process.env.NODE_ENV !== "production") throw error;
    console.error("[portfolio-data] falling back to snapshot:", error);
    return publicOnly(parse(snapshot, "bundled snapshot"));
  }
}

export type { Project };
