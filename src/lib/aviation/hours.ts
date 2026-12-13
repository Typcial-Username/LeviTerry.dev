import "server-only";
import { z } from "zod";
import { SAMPLE_HOURS, SAMPLE_LESSONS } from "./sample";

// Reads the two JSON files the logbook Worker writes to S3.
// Set AVIATION_DATA_URL to the folder holding hours.json and lessons.json.

export const HoursSchema = z.object({
  asOf: z.iso.date(),
  total: z.number(),
  pic: z.number(),
  xc: z.number(),
  night: z.number(),
  instrument: z.number(),
  dualReceived: z.number(),
  dualGiven: z.number(),
  landings: z.number().int(),
  byType: z.record(z.string(), z.number()),
});

export const LessonSchema = z.object({
  date: z.iso.date(),
  n: z.number().int().positive(),
  title: z.string(),
  aircraft: z.string(),
  tail: z.string(),
  tags: z.array(z.string()),
  time: z.number(),
  dual: z.number(),
  ldg: z.number().int(),
});

export type Hours = z.infer<typeof HoursSchema>;
export type Lesson = z.infer<typeof LessonSchema>;

/** Seconds; matches the hourly rebuild in the design guide. */
export const LOGBOOK_REVALIDATE = 3600;
/** Tag for on-demand revalidation from the email Worker. */
export const LOGBOOK_TAG = "aviation-logbook";

// Sample data stands in only outside production, so a missing URL in
// production shows placeholders instead of numbers that look real.
const allowSample = process.env.NODE_ENV !== "production";

async function fetchLogbookFile<T>(file: string, schema: z.ZodType<T>): Promise<T | null> {
  const base = process.env.AVIATION_DATA_URL;
  if (!base) return null;
  try {
    const url = new URL(file, base.endsWith("/") ? base : `${base}/`);
    const res = await fetch(url, {
      next: { revalidate: LOGBOOK_REVALIDATE, tags: [LOGBOOK_TAG] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return schema.parse(await res.json());
  } catch (err) {
    console.error(`[aviation] could not load ${file}:`, err);
    return null;
  }
}

export async function getHours(): Promise<Hours | null> {
  const live = await fetchLogbookFile("hours.json", HoursSchema);
  return live ?? (allowSample ? SAMPLE_HOURS : null);
}

/** Newest first. */
export async function getLessons(): Promise<Lesson[] | null> {
  const live = await fetchLogbookFile("lessons.json", z.array(LessonSchema));
  return live ?? (allowSample ? SAMPLE_LESSONS : null);
}
