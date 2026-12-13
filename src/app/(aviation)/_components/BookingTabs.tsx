"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { LESSON_TYPES, type LessonTypeId } from "../../../lib/aviation/content";
import { QuoteForm } from "./QuoteForm";

export type BookingTab = "lesson" | "quote";

const TABS: { id: BookingTab; label: string }[] = [
  { id: "lesson", label: "LESSON" },
  { id: "quote", label: "FERRY / CONTRACT" },
];

export function BookingTabs({
  initialTab,
  lessonsEnabled,
  quotesEnabled,
  deposit,
}: {
  initialTab: BookingTab;
  lessonsEnabled: boolean;
  quotesEnabled: boolean;
  deposit?: string;
}) {
  const [tab, setTab] = useState<BookingTab>(initialTab);
  const tabRefs = useRef<Record<BookingTab, HTMLButtonElement | null>>({ lesson: null, quote: null });

  function select(next: BookingTab) {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "quote") url.searchParams.set("tab", "quote");
    else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length].id;
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label="Request type" className="av-tabs" onKeyDown={onKeyDown}>
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            className="av-tab"
            onClick={() => select(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="panel-lesson" aria-labelledby="tab-lesson" hidden={tab !== "lesson"}>
        <LessonPanel enabled={lessonsEnabled} deposit={deposit} />
      </div>
      <div role="tabpanel" id="panel-quote" aria-labelledby="tab-quote" hidden={tab !== "quote"}>
        <QuotePanel enabled={quotesEnabled} />
      </div>
    </>
  );
}

function StepHeading({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2 className="av-h3 av-h3--caps">
      <span className="av-mono" style={{ color: "var(--av-cyan)", fontSize: 16 }}>
        {n}{" "}
      </span>
      {children}
    </h2>
  );
}

function LessonPanel({ enabled, deposit }: { enabled: boolean; deposit?: string }) {
  const [lessonId, setLessonId] = useState<LessonTypeId>(LESSON_TYPES[0].id);
  const lesson = LESSON_TYPES.find((l) => l.id === lessonId) ?? LESSON_TYPES[0];

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
      <section className="av-panel" style={{ flex: "999 1 560px", minWidth: 0, padding: 28, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <StepHeading n="01">Choose a lesson</StepHeading>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {LESSON_TYPES.map((l) => (
              <button
                key={l.id}
                type="button"
                className="av-choice"
                aria-pressed={l.id === lessonId}
                onClick={() => setLessonId(l.id)}
              >
                <strong>{l.name}</strong>
                <span>{l.length}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <StepHeading n="02">Choose a time</StepHeading>
          {enabled ? (
            // TODO(CFI): replace with <Cal calLink="..." /> from @calcom/embed-react.
            // Cal.com handles slots, time zones and the Stripe deposit.
            <div className="av-notice av-notice--info">Online scheduling loads here.</div>
          ) : (
            <div className="av-notice av-notice--amber">
              <strong>Not open yet.</strong> Lesson booking opens after I earn my CFI certificate.
            </div>
          )}
          <div className="av-small">All times are Arizona time (MST). Scheduling by Cal.com.</div>
        </div>

        <div className="av-notice av-notice--amber">
          <strong>Reserve the aircraft separately.</strong> This books instructor time only. Please
          reserve the aircraft for the same block in your club or rental scheduler.
        </div>
      </section>

      <aside className="av-panel av-panel--accent" style={{ flex: "1 1 300px", padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="av-label" style={{ color: "var(--av-cyan)" }}>
          SUMMARY
        </div>
        <div className="av-h3" style={{ fontSize: 28 }}>
          {lesson.name}
        </div>
        <div className="av-mono" style={{ fontSize: 14, color: "var(--av-text-2)" }}>
          {lesson.length}
        </div>
        <div style={{ borderTop: "1px solid var(--av-border)", paddingTop: 14, display: "flex", justifyContent: "space-between", fontSize: 15 }}>
          <span className="av-muted">Deposit</span>
          <span className="av-mono">{deposit ?? "[DEPOSIT]"}</span>
        </div>
        {/* Confirmation and payment happen inside the Cal.com embed once it's wired up. */}
        <button type="button" className="av-btn av-btn--primary" disabled>
          Confirm and pay deposit
        </button>
        <div className="av-small">
          If weather or maintenance cancels the lesson, your deposit carries over to the next one.
        </div>
      </aside>
    </div>
  );
}

function QuotePanel({ enabled }: { enabled: boolean }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
      <div className="av-panel" style={{ flex: "999 1 560px", minWidth: 0, padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
        <h2 className="av-h3 av-h3--caps">Trip details</h2>
        {!enabled && (
          <div className="av-notice av-notice--amber">
            <strong>Not open yet.</strong> Ferry and contract quotes open after I earn my Commercial
            certificate and Instrument rating.
          </div>
        )}
        <QuoteForm enabled={enabled} />
      </div>

      <aside className="av-panel" style={{ flex: "1 1 300px", padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 className="av-h3 av-h3--caps">What happens next</h2>
        <ol className="av-steps">
          <li>
            <span>01</span>
            <span>I review the aircraft, the route and your insurance requirements.</span>
          </li>
          <li>
            <span>02</span>
            <span>You receive a written quote covering my fee, expenses and return travel.</span>
          </li>
          <li>
            <span>03</span>
            <span>We choose a weather window together. Safety decides the final go or no-go.</span>
          </li>
        </ol>
        <div className="av-small" style={{ borderTop: "1px solid var(--av-border)", paddingTop: 12 }}>
          Pilot services only. Aircraft and charter flights are not offered.
        </div>
      </aside>
    </div>
  );
}
