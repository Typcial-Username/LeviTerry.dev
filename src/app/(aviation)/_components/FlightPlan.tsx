export type Waypoint = {
  label: string;
  state: "done" | "current" | "planned";
};

/**
 * Square-cornered pills joined by ━━ legs. The current waypoint is magenta,
 * finished ones cyan, the rest outlined. Used for certificates on /fly and
 * milestones on /fly/log.
 */
export function FlightPlan({ waypoints, label }: { waypoints: Waypoint[]; label: string }) {
  return (
    <ol className="av-plan" aria-label={label}>
      {waypoints.map((wp, i) => {
        const next = waypoints[i + 1];
        const flown = wp.state !== "planned" && next && next.state !== "planned";
        return (
          <li key={wp.label}>
              <span
                className={`av-pill${wp.state === "current" ? " av-pill--current" : wp.state === "done" ? " av-pill--done" : ""}`}
                aria-current={wp.state === "current" ? "step" : undefined}
              >
                {wp.label}
              </span>
              {next && (
                <span aria-hidden="true" className={`av-leg${flown || wp.state === "current" ? " av-leg--flown" : ""}`}>
                  ━━
                </span>
              )}
          </li>
        );
      })}
    </ol>
  );
}
