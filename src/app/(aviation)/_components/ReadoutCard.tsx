/** Mono label over a large mono value. `primary` turns the value cyan (totals). */
export function ReadoutCard({
  label,
  value,
  primary = false,
}: {
  label: string;
  value: string | number;
  primary?: boolean;
}) {
  return (
    <div className={`av-readout${primary ? " av-readout--primary" : ""}`}>
      <div className="av-label">{label}</div>
      <div className="av-readout__value">{value}</div>
    </div>
  );
}
