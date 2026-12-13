import type { Metadata } from "next";
import { getAviationConfig } from "../../../../lib/aviation/config";
import { getHours, getLessons } from "../../../../lib/aviation/hours";
import { hrs, pad2, shortDate } from "../../../../lib/aviation/format";
import { FlightPlan, type Waypoint } from "../../_components/FlightPlan";
import { LessonRow } from "../../_components/LessonRow";
import { ReadoutCard } from "../../_components/ReadoutCard";

export const metadata: Metadata = {
  title: "Training log",
  description: "Lessons, milestones and logbook totals from my private pilot training.",
};

export const revalidate = 3600;

export default async function TrainingLogPage() {
  const [config, hours, lessons] = await Promise.all([
    getAviationConfig(),
    getHours(),
    getLessons(),
  ]);
  const { training } = config;

  // The latest dated milestone is current; earlier dated ones are done.
  const lastDone = training.milestones.findLastIndex((m) => m.date);
  const milestones: Waypoint[] = training.milestones.map((m, i) => ({
    label: [m.label, m.date ? shortDate(m.date) : m.planned].filter(Boolean).join(" · "),
    state: i === lastDone ? "current" : m.date ? "done" : "planned",
  }));

  const ground = training.groundSchool;
  const groundPct = ground ? Math.round((ground.done / ground.total) * 100) : 0;
  const nextLesson = (lessons?.[0]?.n ?? 0) + 1;

  return (
    <div className="av-wrap" style={{ paddingTop: 56, paddingBottom: 72, display: "flex", flexDirection: "column", gap: 32 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 760 }}>
        <div className="av-eyebrow">
          Training log<span className="av-sep">|</span>
          {training.program}
        </div>
        <h1 className="av-h1 av-h1--page">Learning to fly, one lesson at a time</h1>
        <p className="av-lede" style={{ fontSize: 18, maxWidth: "none" }}>
          Lessons, milestones and logbook totals from my private pilot training, updated after
          every flight.
        </p>
      </div>

      <div className="av-row" style={{ gap: 12 }}>
        <ReadoutCard label="TOTAL" value={hrs(hours?.total)} primary />
        <ReadoutCard label="DUAL RCVD" value={hrs(hours?.dualReceived)} />
        <ReadoutCard label="LANDINGS" value={hours?.landings ?? "[0]"} />
        <ReadoutCard label="LESSONS" value={lessons?.length ?? "[0]"} />
      </div>

      <section aria-labelledby="milestones" className="av-panel" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
        <h2 id="milestones" className="av-h3 av-h3--caps" style={{ fontSize: 28 }}>
          Milestones
        </h2>
        <FlightPlan waypoints={milestones} label="Training milestones" />
        {ground && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span style={{ color: "var(--av-text-2)" }}>Ground school</span>
              <span className="av-mono">
                {ground.done} / {ground.total}
              </span>
            </div>
            <div
              className="av-progress"
              role="progressbar"
              aria-label="Ground school sections complete"
              aria-valuemin={0}
              aria-valuemax={ground.total}
              aria-valuenow={ground.done}
            >
              <div style={{ width: `${groundPct}%` }} />
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="lessons" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 id="lessons" className="av-h2 av-h2--sm">
          Lessons
        </h2>
        {lessons === null && (
          <div className="av-notice av-notice--info">Logbook sync isn&apos;t connected yet.</div>
        )}
        {lessons?.map((lesson) => (
          <LessonRow key={`${lesson.date}-${lesson.n}`} lesson={lesson} />
        ))}
        <div className="av-pending">LESSON {pad2(nextLesson)} · PENDING</div>
      </section>
    </div>
  );
}
