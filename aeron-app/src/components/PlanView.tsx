import type { Aircraft } from "@/lib/types";
/** Outline seen from above, computed only from length and wingspan (or rotor diameter). Proportions of wings and engines are generic. */
export function planShape(a: Aircraft) {
  const L = a.length ?? 0, S = a.span ?? 0;
  if (!L || !S) return null;
  const heli = a.category === "Helicopter", straight = a.engineType === "Turboprop" || a.engineType === "Piston";
  const rear = ["erj145", "crj900", "g650er", "citation-ii"].includes(a.id), n = a.engine.count ?? 0, r = Math.max(L * (a.category === "General" ? 0.055 : 0.043), 0.6);
  const f = heli ? `M0 ${-r * 1.7}C${r * 1.6} ${-r * 1.7} ${r * 1.5} ${L * 0.3} ${r * 0.35} ${L * 0.38}L${r * 0.25} ${L * 0.6}H${-r * 0.25}L${-r * 0.35} ${L * 0.38}C${-r * 1.5} ${L * 0.3} ${-r * 1.6} ${-r * 1.7} 0 ${-r * 1.7}Z`
    : `M0 0C${r * 0.8} ${r * 0.5} ${r} ${r * 2} ${r} ${r * 3.2}V${L * 0.7}C${r} ${L * 0.86} ${r * 0.3} ${L} 0 ${L}C${-r * 0.3} ${L} ${-r} ${L * 0.86} ${-r} ${L * 0.7}V${r * 3.2}C${-r} ${r * 2} ${-r * 0.8} ${r * 0.5} 0 0Z`;
  const h = S / 2, root = straight ? L * 0.36 : rear ? L * 0.42 : L * 0.33, chord = straight ? L * 0.105 : L * 0.17, sweep = straight ? 0 : h * 0.52, tip = straight ? chord * 0.6 : L * 0.035;
  const wing = (s: number) => `M0 ${root}L${s * h} ${root + sweep}V${root + sweep + tip}L${s * r} ${root + chord}Z`;
  const t = h * 0.36, tr = L * 0.86, tail = (s: number) => `M0 ${tr}L${s * t} ${tr + (straight ? 0 : t * 0.55)}v${L * 0.03}L0 ${tr + L * 0.075}Z`;
  const spots = heli || a.category === "General" && n === 1 ? [] : rear ? [[r * 1.9, L * 0.7]] : n === 4 ? [[h * 0.34, 0], [h * 0.64, 0]] : [[h * (straight ? 0.3 : 0.33), 0]];
  const eng = spots.flatMap(([x, y]) => [x, -x].map((ex) => { const top = y || root + (sweep * Math.abs(ex)) / h - L * 0.045; return { x: ex, y: top, w: Math.min(r * 0.95, L * 0.045), h: L * 0.075 }; }));
  return { heli, f, wings: heli ? [] : [wing(1), wing(-1), tail(1), tail(-1)], eng, L, S, top: heli ? -h : 0, bottom: heli ? Math.max(L * 0.6, h) : L };
}
export function PlanView({ a, className, color = "currentColor" }: { a: Aircraft; className?: string; color?: string }) {
  const p = planShape(a);
  if (!p) return null;
  const pad = Math.max(p.S, p.L) * 0.02;
  return <svg viewBox={`${-p.S / 2 - pad} ${p.top - pad} ${p.S + 2 * pad} ${p.bottom - p.top + 2 * pad}`} className={className} role="img" aria-label={`Outline of the ${a.name} from above`}><Plan p={p} color={color} /></svg>;
}
export function Plan({ p, color }: { p: NonNullable<ReturnType<typeof planShape>>; color: string }) {
  return <g fill={color}>{p.wings.map((d) => <path key={d} d={d} />)}{p.eng.map((e, i) => <rect key={i} x={e.x - e.w / 2} y={e.y} width={e.w} height={e.h} rx={e.w * 0.35} />)}<path d={p.f} />{p.heli && <g stroke={color} strokeWidth={p.S * 0.022} fill="none"><circle r={p.S / 2} opacity=".35" strokeWidth={p.S * 0.008} /><path d={`M${-p.S * 0.354} ${-p.S * 0.354}L${p.S * 0.354} ${p.S * 0.354}M${p.S * 0.354} ${-p.S * 0.354}L${-p.S * 0.354} ${p.S * 0.354}`} /></g>}</g>;
}
/** Several aircraft side by side at one scale. */
export function Lineup({ list, light }: { list: Aircraft[]; light?: boolean }) {
  const ps = list.map((a) => ({ a, p: planShape(a) })).filter((x) => x.p), gap = 6;
  const W = ps.reduce((s, x) => s + x.p!.S + gap, -gap), H = Math.max(...ps.map((x) => x.p!.bottom - x.p!.top));
  let x = 0;
  const c = light ? "#0a1422" : "#e8edf2";
  return <svg viewBox={`-1 -1 ${W + 2} ${H + 2}`} className="block h-auto w-full" role="img" aria-label={`Outlines at one scale: ${list.map((a) => a.name).join(", ")}`}>{ps.map(({ a, p }) => { const cx = x + p!.S / 2; x += p!.S + gap; return <g key={a.id} transform={`translate(${cx} ${H - p!.bottom})`}><Plan p={p!} color={c} /></g>; })}</svg>;
}
