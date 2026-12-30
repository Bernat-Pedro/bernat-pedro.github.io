import type { Runway } from "@/lib/types";
/** Runways drawn from the coordinates of their two ends. North is up. Runways without coordinates are left out and counted by the caller. */
export const plotted = (rw: Runway[]) => rw.filter((r) => r[8] != null && r[9] != null && r[10] != null && r[11] != null && (r[8] !== r[10] || r[9] !== r[11]));
export function RunwayPlan({ rw, label, size, className, labels = true, light }: { rw: Runway[]; label: string; size?: number; className?: string; labels?: boolean; light?: boolean }) {
  const p = plotted(rw);
  if (!p.length) return null;
  const lat0 = p[0][8]!, lon0 = p[0][9]!, k = Math.cos((lat0 * Math.PI) / 180) * 111320;
  const xy = (la: number, lo: number): [number, number] => [(lo - lon0) * k, -(la - lat0) * 110574];
  const seg = p.map((r) => ({ r, a: xy(r[8]!, r[9]!), b: xy(r[10]!, r[11]!) }));
  const xs = seg.flatMap((s) => [s.a[0], s.b[0]]), ys = seg.flatMap((s) => [s.a[1], s.b[1]]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, span = size ?? Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 900) * (labels ? 1.32 : 1.1);
  const ink = light ? "#0a1422" : "#e8edf2", soft = light ? "#46596d" : "#9baec1", fs = span * 0.032;
  return (
    <svg viewBox={`${mx - span / 2} ${my - span / 2} ${span} ${span}`} className={className} role="img" aria-label={label}>
      {seg.map(({ r, a, b }, i) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, off = fs * 1.1; return <g key={i}><path d={`M${a}L${b}`} stroke={ink} strokeWidth={Math.max(((r[3] ?? 100) * 0.3048), span * 0.0085)} />{labels && ([[r[0], a, -1], [r[1], b, 1]] as const).map(([t, q, s], j) => t && <text key={j} x={q[0] + ux * off * s} y={q[1] + uy * off * s} fontSize={fs} fill={soft} textAnchor="middle" dominantBaseline="central" fontFamily="IBM Plex Mono, monospace">{t}</text>)}</g>; })}
    </svg>
  );
}
