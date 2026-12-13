"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AIRCRAFT_STATUS } from "../../../lib/aviation/content";

// <altcha-widget> JSX types ship with the "altcha" package.

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string; fields?: Record<string, string[] | undefined> };

/** Ferry / contract quote request. Posts JSON to /api/quote. */
export function QuoteForm({ enabled }: { enabled: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // The ALTCHA web component touches window, so load it client-side only,
  // and only when the form is live (no challenge requests before then).
  useEffect(() => {
    if (enabled) void import("altcha");
  }, [enabled]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, operationalControl: data.operationalControl === "on" }),
      });
      const json = (await res.json()) as { success: boolean; message?: string; fields?: Record<string, string[]> };
      if (res.ok && json.success) {
        form.reset();
        setStatus({ kind: "sent" });
      } else {
        setStatus({ kind: "error", message: json.message ?? "Something went wrong.", fields: json.fields });
      }
    } catch {
      setStatus({ kind: "error", message: "Couldn't reach the server. Please try again." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="av-notice av-notice--info" role="status">
        Thanks. Your request is in, and I&apos;ll reply by email with a written quote.
      </div>
    );
  }

  const fieldErr = (name: string) => (status.kind === "error" ? status.fields?.[name]?.[0] : undefined);
  const field = (name: string) => ({
    name,
    "aria-invalid": fieldErr(name) ? true : undefined,
    "aria-describedby": fieldErr(name) ? `${name}-error` : undefined,
  });
  const errorFor = (name: string) =>
    fieldErr(name) ? (
      <span id={`${name}-error`} className="av-field__error">
        {fieldErr(name)}
      </span>
    ) : null;

  return (
    <form className="av-form" onSubmit={onSubmit}>
      <fieldset disabled={!enabled || status.kind === "sending"}>
        <div className="av-row">
          <label className="av-field">
            Name
            <input type="text" autoComplete="name" placeholder="Full name" required maxLength={120} {...field("name")} />
            {errorFor("name")}
          </label>
          <label className="av-field">
            Email
            <input type="email" autoComplete="email" placeholder="you@example.com" required {...field("email")} />
            {errorFor("email")}
          </label>
        </div>
        <div className="av-row">
          <label className="av-field" style={{ flex: "1 1 140px" }}>
            Tail number
            <input type="text" placeholder="N12345" required maxLength={10} {...field("tail")} />
            {errorFor("tail")}
          </label>
          <label className="av-field" style={{ flex: "2 1 260px" }}>
            Make and model
            <input type="text" placeholder="e.g. Cessna 182T" required maxLength={120} {...field("model")} />
            {errorFor("model")}
          </label>
        </div>
        <div className="av-row">
          <label className="av-field" style={{ flex: "1 1 160px" }}>
            Departure
            <input type="text" placeholder="Airport ID" required maxLength={4} {...field("departure")} />
            {errorFor("departure")}
          </label>
          <label className="av-field" style={{ flex: "1 1 160px" }}>
            Destination
            <input type="text" placeholder="Airport ID" required maxLength={4} {...field("destination")} />
            {errorFor("destination")}
          </label>
          <label className="av-field" style={{ flex: "1 1 160px" }}>
            Earliest date
            <input type="date" required {...field("earliestDate")} />
            {errorFor("earliestDate")}
          </label>
        </div>
        <label className="av-field">
          Aircraft status
          <select {...field("status")} defaultValue={AIRCRAFT_STATUS[0].id}>
            {AIRCRAFT_STATUS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="av-field">
          Insurance pilot requirements
          <textarea
            rows={3}
            maxLength={4000}
            placeholder="Paste your policy's pilot requirements, if you have them"
            {...field("insurance")}
          />
        </label>
        <label className="av-check">
          <input type="checkbox" name="operationalControl" required />
          I own or operate this aircraft, will provide it for the flight, and retain operational
          control.
        </label>
        {enabled ? (
          <altcha-widget challengeurl="/api/altcha" name="altcha" />
        ) : (
          <div className="av-notice av-notice--info">ALTCHA verification</div>
        )}
        {status.kind === "error" && (
          <div className="av-field__error" role="alert">
            {status.message}
          </div>
        )}
        <button type="submit" className="av-btn av-btn--primary" style={{ alignSelf: "flex-start" }}>
          {status.kind === "sending" ? "Sending…" : "Request a quote"}
        </button>
      </fieldset>
    </form>
  );
}
