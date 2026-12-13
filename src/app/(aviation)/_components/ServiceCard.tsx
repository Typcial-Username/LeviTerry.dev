import type { ServiceCopy } from "../../../lib/aviation/content";

/** Availability line, condensed title, one sentence, three bullets, rate in mono. */
export function ServiceCard({
  copy,
  enabled,
  rate,
}: {
  copy: ServiceCopy;
  enabled: boolean;
  rate?: string;
}) {
  return (
    <article className="av-panel av-service">
      <div className={`av-service__status${enabled ? " av-service__status--open" : ""}`}>
        {enabled ? "Available now" : copy.unlock}
      </div>
      <h3 className="av-h3">{copy.title}</h3>
      <p>{copy.description}</p>
      <ul>
        {copy.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <div className="av-service__rate">
        {rate ?? copy.defaultRate ?? "[YOUR RATE]"}
        <span> {copy.unit}</span>
      </div>
    </article>
  );
}
