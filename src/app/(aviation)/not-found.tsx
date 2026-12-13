import type { Metadata } from "next";
import Link from "next/link";
import { RequestedPath } from "../../components/RequestedPath";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div
      className="av-wrap"
      style={{ paddingTop: 72, paddingBottom: 96, display: "flex", flexDirection: "column", gap: 24, maxWidth: 820 }}
    >
      <div className="av-eyebrow">
        Error 404<span className="av-sep">|</span>Page not found
      </div>
      <h1 className="av-h1 av-h1--page">This page isn&apos;t on the flight plan</h1>
      <p className="av-lede">
        The address may be mistyped, or the page may have moved. Services, booking and the training
        log are all linked below.
      </p>

      <div className="av-readout" style={{ flex: "none" }}>
        <div className="av-label">REQUESTED</div>
        <div className="av-mono" style={{ fontSize: 18, color: "var(--av-cyan)", overflowWrap: "anywhere" }}>
          <RequestedPath />
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/fly" className="av-btn av-btn--primary">
          Back to services
        </Link>
        <Link href="/fly/log" className="av-btn av-btn--secondary">
          Training log
        </Link>
        <Link href="/fly/book" className="av-btn av-btn--secondary">
          Book or request a quote
        </Link>
      </div>
    </div>
  );
}
