import type { Hours } from "../../../lib/aviation/hours";
import { hrs } from "../../../lib/aviation/format";

/** Logbook totals beside the decorative altitude tape. Placeholders when sync isn't connected. */
export function LogbookCard({ hours }: { hours: Hours | null }) {
  const rows: [string, number | undefined][] = [
    ["PIC", hours?.pic],
    ["XC", hours?.xc],
    ["NIGHT", hours?.night],
    ["INST", hours?.instrument],
    ["DUAL RCVD", hours?.dualReceived],
    ["DUAL GIVEN", hours?.dualGiven],
  ];
  const types = hours ? Object.entries(hours.byType) : [];

  return (
    <aside aria-label="Logbook totals" className="av-panel av-logbook">
      <AltitudeTape readout={hours ? hours.total.toFixed(1).padStart(5, "0") : "[0000]"} />
      <div className="av-logbook__body">
        <div className="av-label">LOGBOOK · SYNCED {hours?.asOf ?? "[DATE]"}</div>
        <div className="av-logbook__total">
          Total time <span>{hrs(hours?.total, "[000.0]")}</span>
        </div>
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{hrs(value)}</dd>
            </div>
          ))}
        </dl>
        <div className="av-logbook__types">
          Time in type:{" "}
          {types.length
            ? types.map(([type, t]) => `${type} ${hrs(t)}`).join(" · ")
            : "[TYPE 00.0]"}
        </div>
      </div>
    </aside>
  );
}

function AltitudeTape({ readout }: { readout: string }) {
  return (
    <svg
      width="74"
      height="250"
      viewBox="0 0 74 250"
      role="img"
      aria-label="Total time shown on an altitude-style tape"
      style={{ flex: "none" }}
    >
      <rect x="0" y="0" width="74" height="250" rx="4" fill="var(--av-panel-deep)" />
      <g stroke="var(--av-muted)" strokeWidth="1.5">
        {[25, 75, 175, 225].map((y) => (
          <line key={y} x1="0" y1={y} x2="14" y2={y} />
        ))}
        {[50, 100, 150, 200].map((y) => (
          <line key={y} x1="0" y1={y} x2="8" y2={y} />
        ))}
      </g>
      <g fill="var(--av-muted)" fontFamily="var(--av-font-mono)" fontSize="11">
        <text x="20" y="29">+200</text>
        <text x="20" y="79">+100</text>
        <text x="20" y="179">-100</text>
        <text x="20" y="229">-200</text>
      </g>
      <path d="M0 110h66l8 15-8 15H0z" fill="var(--av-bg)" stroke="var(--av-text)" strokeWidth="1.5" />
      <text
        x="6"
        y="131"
        fill="var(--av-text)"
        fontFamily="var(--av-font-mono)"
        fontSize="15"
        fontWeight="700"
      >
        {readout}
      </text>
    </svg>
  );
}
