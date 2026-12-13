import type { Metadata } from "next";
import Link from "next/link";
import { getAviationConfig, getService } from "../../../lib/aviation/config";
import { getHours } from "../../../lib/aviation/hours";
import {
  CERTIFICATE_IDS,
  CERTIFICATE_LABELS,
  GOOD_TO_KNOW,
  SERVICE_COPY,
} from "../../../lib/aviation/content";
import { FlightPlan, type Waypoint } from "../_components/FlightPlan";
import { LogbookCard } from "../_components/LogbookCard";
import { ServiceCard } from "../_components/ServiceCard";

export const metadata: Metadata = {
  title: "Flight instruction and pilot services",
};

export const revalidate = 3600;

const CARD_ORDER = ["cfi", "contract", "ferry"] as const;

export default async function FlyPage() {
  const [config, hours] = await Promise.all([getAviationConfig(), getHours()]);
  const currentIdx = CERTIFICATE_IDS.indexOf(config.pilot.current);

  const plan: Waypoint[] = CERTIFICATE_IDS.map((id, i) => ({
    label: CERTIFICATE_LABELS[id],
    state: i < currentIdx ? "done" : i === currentIdx ? "current" : "planned",
  }));

  return (
    <>
      <section
        className="av-wrap"
        style={{ paddingTop: 72, paddingBottom: 64, display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}
      >
        <div style={{ flex: "999 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="av-eyebrow">
            {config.pilot.base}
            <span className="av-sep">|</span>Part 91<span className="av-sep">|</span>Your aircraft
          </div>
          <h1 className="av-h1">Flight instruction and pilot services</h1>
          <p className="av-lede">
            Lessons, contract flying and aircraft ferry, flown in your aircraft. My ratings and
            logbook totals are posted below and updated from my logbook.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
            <Link href="/fly/book" className="av-btn av-btn--primary">
              Book a lesson
            </Link>
            <Link href="/fly/book?tab=quote" className="av-btn av-btn--secondary">
              Request a ferry quote
            </Link>
          </div>
        </div>
        <LogbookCard hours={hours} />
      </section>

      <section
        aria-label="Certificate progress"
        style={{ background: "var(--av-panel)", borderTop: "1px solid var(--av-border)", borderBottom: "1px solid var(--av-border)" }}
      >
        <div
          className="av-wrap"
          style={{ paddingTop: 22, paddingBottom: 22, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}
        >
          <span className="av-label" style={{ fontSize: 13, marginRight: 6 }}>
            FLIGHT PLAN
          </span>
          <FlightPlan waypoints={plan} label="Certificates" />
          <span style={{ marginLeft: "auto", fontSize: 14 }} className="av-muted">
            Services open as each certificate is earned.
          </span>
        </div>
      </section>

      <section
        id="services"
        className="av-wrap"
        style={{ paddingTop: 72, paddingBottom: 24, display: "flex", flexDirection: "column", gap: 28 }}
      >
        <h2 className="av-h2">Services</h2>
        <div className="av-row">
          {CARD_ORDER.map((id) => {
            const svc = getService(config, id);
            return (
              <ServiceCard key={id} copy={SERVICE_COPY[id]} enabled={svc?.enabled ?? false} rate={svc?.rate} />
            );
          })}
        </div>
      </section>

      <section className="av-wrap" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div className="av-panel" style={{ padding: 32, display: "flex", flexWrap: "wrap", gap: 32 }}>
          <h2 className="av-h2 av-h2--sm" style={{ flex: "1 1 220px" }}>
            Good to know
          </h2>
          <div style={{ flex: "3 1 560px", display: "flex", flexWrap: "wrap", gap: 24, fontSize: 15, color: "var(--av-text-2)" }}>
            {GOOD_TO_KNOW.map((item) => (
              <div key={item.title} style={{ flex: "1 1 240px" }}>
                <div style={{ fontWeight: 600, color: "var(--av-text)" }}>{item.title}</div>
                {item.body}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="credentials"
        className="av-wrap"
        style={{ paddingTop: 24, paddingBottom: 72, display: "flex", flexDirection: "column", gap: 24 }}
      >
        <h2 className="av-h2">Credentials</h2>
        <dl className="av-row" style={{ margin: 0 }}>
          {config.credentials.map((c) => (
            <div key={c.label} className="av-panel" style={{ flex: "1 1 220px", borderRadius: 8, padding: 16 }}>
              <dt className="av-label">{c.label}</dt>
              <dd style={{ margin: 0, fontWeight: 600, fontSize: 17 }}>{c.value}</dd>
            </div>
          ))}
        </dl>
        <p className="av-muted" style={{ margin: 0, fontSize: 14 }}>
          Logbook records and certificate details are shared directly with owners and insurers on
          request.
        </p>
      </section>
    </>
  );
}
