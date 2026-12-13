import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { z } from "zod";
import { CERTIFICATE_IDS, SERVICE_IDS, type ServiceId } from "./content";

const Service = z.object({
  id: z.enum(SERVICE_IDS),
  enabled: z.boolean(),
  rate: z.string().optional(),
  deposit: z.string().optional(),
  booking: z.enum(["cal", "quote", "none"]),
});

const Milestone = z.object({
  label: z.string(),
  /** ISO date it happened. Present = done. */
  date: z.iso.date().optional(),
  /** Free text for a planned date, e.g. "[DATE]". */
  planned: z.string().optional(),
});

const Config = z.object({
  pilot: z.object({
    name: z.string(),
    base: z.string(),
    current: z.enum(CERTIFICATE_IDS),
  }),
  credentials: z.array(z.object({ label: z.string(), value: z.string() })),
  training: z.object({
    program: z.string(),
    groundSchool: z
      .object({ done: z.number().int().min(0), total: z.number().int().positive() })
      .optional(),
    milestones: z.array(Milestone),
  }),
  services: z.array(Service),
});

export type AviationConfig = z.infer<typeof Config>;
export type ServiceConfig = z.infer<typeof Service>;
export type MilestoneConfig = z.infer<typeof Milestone>;

const CONFIG_FILE = path.join(process.cwd(), "src/config/aviation.yaml");

/** Loads and validates the private config. A small file, so it is read on each render. */
export async function getAviationConfig(): Promise<AviationConfig> {
  return Config.parse(YAML.parse(await readFile(CONFIG_FILE, "utf8")));
}

export function getService(config: AviationConfig, id: ServiceId): ServiceConfig | undefined {
  return config.services.find((s) => s.id === id);
}

export function isEnabled(config: AviationConfig, id: ServiceId): boolean {
  return getService(config, id)?.enabled ?? false;
}
