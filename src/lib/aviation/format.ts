// Readout formatting. Every number on the aviation pages goes through here
// so hours always show one decimal and placeholders stay consistent.

export function hrs(value: number | null | undefined, placeholder = "[00.0]"): string {
  return value == null ? placeholder : value.toFixed(1);
}

/** "2026-12-07" -> "DEC 07" */
export function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${month.toUpperCase()} ${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
