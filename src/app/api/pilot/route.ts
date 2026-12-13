import { NextResponse } from "next/server";
import { getAviationConfig } from "../../../lib/aviation/config";
import { getHours, getLessons } from "../../../lib/aviation/hours";
import { CERTIFICATE_IDS, CERTIFICATE_LABELS } from "../../../lib/aviation/content";

// Public pilot.json. Every field is whitelisted here: rates, deposits and
// sync settings from the private config never appear in this response.

export const revalidate = 3600;

export async function GET() {
  const [config, hours, lessons] = await Promise.all([
    getAviationConfig(),
    getHours(),
    getLessons(),
  ]);
  const currentIdx = CERTIFICATE_IDS.indexOf(config.pilot.current);

  return NextResponse.json({
    name: config.pilot.name,
    base: config.pilot.base,
    certificates: CERTIFICATE_IDS.map((id, i) => ({
      id,
      label: CERTIFICATE_LABELS[id],
      status: i < currentIdx ? "earned" : i === currentIdx ? "current" : "planned",
    })),
    training: {
      program: config.training.program,
      groundSchool: config.training.groundSchool ?? null,
      milestones: config.training.milestones.map((m) => ({ label: m.label, date: m.date ?? null })),
      lessons: lessons?.length ?? 0,
    },
    hours: hours && {
      asOf: hours.asOf,
      total: hours.total,
      pic: hours.pic,
      xc: hours.xc,
      night: hours.night,
      instrument: hours.instrument,
      dualReceived: hours.dualReceived,
      dualGiven: hours.dualGiven,
      landings: hours.landings,
      byType: hours.byType,
    },
    services: config.services.filter((s) => s.enabled).map((s) => s.id),
  });
}
