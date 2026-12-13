import type { Hours, Lesson } from "./hours";

// Development stand-in for the Worker's output, filled with the real
// lessons so far. Never served in production (see hours.ts).

export const SAMPLE_HOURS: Hours = {
  asOf: "2026-12-10",
  total: 2.7,
  pic: 0,
  xc: 0,
  night: 0,
  instrument: 0,
  dualReceived: 2.7,
  dualGiven: 0,
  landings: 2,
  byType: { C172: 2.7 },
};

/** Newest first. */
export const SAMPLE_LESSONS: Lesson[] = [
  {
    date: "2026-12-10",
    n: 2,
    title: "Airwork",
    aircraft: "C172N",
    tail: "N738VY",
    tags: ["slow flight", "stalls", "steep turns", "climbs and descents"],
    time: 1.4,
    dual: 1.4,
    ldg: 1,
  },
  {
    date: "2026-12-07",
    n: 1,
    title: "Intro to airwork",
    aircraft: "C172N",
    tail: "N734MW",
    tags: ["slow flight", "stalls", "steep turns", "climbs and descents"],
    time: 1.3,
    dual: 1.3,
    ldg: 1,
  },
];
