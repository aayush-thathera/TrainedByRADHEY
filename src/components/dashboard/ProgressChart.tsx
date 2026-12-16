/** Lightweight SVG line chart (no chart library). */
export function ProgressChart({ points, unit, label }: { points: { date: string; value: number }[]; unit: string; label: string }) {
  if (points.length < 2)
    return <p className="py-10 text-center text-sm text-mute">Log at least two {label.toLowerCase()} entries to see your trend.</p>;
  const W = 720;
  const H = 240;
  const P = { t: 20, r: 20, b: 34, l: 48 };
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pad = (max - min || 1) * 0.15;
  const lo = min - pad;
  const hi = max + pad;
  const x = (i: number) => P.l + (i / (points.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${d} L${x(points.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  const ticks = [lo + (hi - lo) * 0.1, (lo + hi) / 2, hi - (hi - lo) * 0.1];
  const change = vals[vals.length - 1] - vals[0];
  return (
    <figure>
      <figcaption className="mb-3 flex items-baseline justify-between text-sm">
        <span className="font-bold">{label}</span>
        <span className="text-mute">
          {vals[vals.length - 1]} {unit} · change {change > 0 ? "+" : ""}
          {change.toFixed(1)} {unit}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${label} trend from ${vals[0]} to ${vals[vals.length - 1]} ${unit}`}>
        <defs>
          <linearGradient id="pc-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#a5a5a5">
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#pc-fill)" />
        <path d={d} fill="none" stroke="#ff6b00" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.value)} r="3.5" fill="#080808" stroke="#ff6b00" strokeWidth="2">
            <title>{`${p.date}: ${p.value} ${unit}`}</title>
          </circle>
        ))}
        <text x={P.l} y={H - 10} fontSize="11" fill="#a5a5a5">{points[0].date}</text>
        <text x={W - P.r} y={H - 10} fontSize="11" fill="#a5a5a5" textAnchor="end">{points[points.length - 1].date}</text>
      </svg>
    </figure>
  );
}
