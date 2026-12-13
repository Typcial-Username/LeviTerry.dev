/** Mono, uppercase, cyan-outlined tags. "and" becomes "+" to keep them short. */
export function Tags({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="av-tags" aria-label={label}>
      {items.map((t) => (
        <li key={t} className="av-tag">
          {t.replace(/\s+and\s+/gi, " + ")}
        </li>
      ))}
    </ul>
  );
}
