import { budgetBand, destById, MONTHS, type Destination } from "@/data/destinations";
import { expById } from "@/data/experiences";
import { stayById, BAND_ESTIMATE } from "@/data/stays";
import type { ItemRef } from "@/data/collections";
import type { PhotoId } from "@/data/photos";

export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`);
export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const has = (hay: string, q: string) => fold(q).split(/\s+/).filter(Boolean).every((w) => fold(hay).includes(w));

/** Turns [1,2,9,10,11] into "January to February and September to November". */
export function monthsText(m: number[], short = false) {
  const name = (i: number) => (short ? MONTHS[i - 1].slice(0, 3) : MONTHS[i - 1]);
  const runs: [number, number][] = [];
  for (const i of [...m].sort((a, b) => a - b)) {
    const last = runs[runs.length - 1];
    if (last && i === last[1] + 1) last[1] = i;
    else runs.push([i, i]);
  }
  if (runs.length > 1 && runs[0][0] === 1 && runs[runs.length - 1][1] === 12) {
    const first = runs.shift()!;
    runs[runs.length - 1][1] = first[1];
  }
  const parts = runs.map(([a, b]) => (a === b ? name(a) : `${name(a)} to ${name(b)}`));
  return parts.length < 2 ? (parts[0] ?? "") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

export type Resolved = { ref: ItemRef; kind: "dest" | "stay" | "exp"; id: string; title: string; sub: string; href: string; photo: PhotoId; lat: number; lng: number; dest: Destination; cost: number | null };
export function resolve(ref: string): Resolved | null {
  const [kind, id] = ref.split(":");
  if (kind === "dest" && destById[id]) {
    const d = destById[id];
    return { ref: ref as ItemRef, kind, id, title: d.name, sub: d.country, href: `/explore/${id}/`, photo: d.photo, lat: d.lat, lng: d.lng, dest: d, cost: null };
  }
  if (kind === "stay" && stayById[id]) {
    const s = stayById[id], d = destById[s.dest];
    return { ref: ref as ItemRef, kind, id, title: s.name, sub: `${s.place}, ${d.country}`, href: `/stays/${id}/`, photo: s.photo, lat: s.lat, lng: s.lng, dest: d, cost: BAND_ESTIMATE[s.band] };
  }
  if (kind === "exp" && expById[id]) {
    const e = expById[id], d = destById[e.dest];
    return { ref: ref as ItemRef, kind, id, title: e.title, sub: `${e.place}, ${d.country}`, href: `/experiences/#${id}`, photo: e.photo, lat: e.lat, lng: e.lng, dest: d, cost: e.cost };
  }
  return null;
}
export const KIND_LABEL = { dest: "Destination", stay: "Stay", exp: "Experience" } as const;

export const bandOf = (d: Destination) => budgetBand(d.perDay) as 1 | 2 | 3 | 4;
export const costText = (c: number | null) => (c === null ? "Price varies" : c === 0 ? "Free" : `About €${c}`);

// Dates are handled as local calendar days (yyyy-mm-dd), never as instants.
export const parseDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const toDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (s: string, n: number) => { const d = parseDay(s); d.setDate(d.getDate() + n); return toDay(d); };
export const dayCount = (a: string, b: string) => Math.max(1, Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 864e5) + 1);
export const fmtDay = (s: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) => parseDay(s).toLocaleDateString("en-GB", o);
export const fmtRange = (a: string, b: string) => `${fmtDay(a, { day: "numeric", month: a.slice(0, 7) === b.slice(0, 7) ? undefined : "long" })} to ${fmtDay(b, { day: "numeric", month: "long", year: "numeric" })}`;
export const validDay = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(parseDay(s).getTime());

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
/** Points along the great circle, so long routes curve as they do in reality. */
export function arc(a: { lat: number; lng: number }, b: { lat: number; lng: number }, n = 48): [number, number][] {
  const r = Math.PI / 180, km = distanceKm(a, b);
  if (km < 300) return [[a.lng, a.lat], [b.lng, b.lat]];
  const v = (p: { lat: number; lng: number }) => [Math.cos(p.lat * r) * Math.cos(p.lng * r), Math.cos(p.lat * r) * Math.sin(p.lng * r), Math.sin(p.lat * r)];
  const A = v(a), B = v(b), w = km / 6371, out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = Math.sin((1 - t) * w) / Math.sin(w), u = Math.sin(t * w) / Math.sin(w);
    const [x, y, z] = A.map((c, k) => c * s + B[k] * u);
    let lng = Math.atan2(y, x) / r;
    const prev = out[out.length - 1];
    if (prev) { while (lng - prev[0] > 180) lng -= 360; while (lng - prev[0] < -180) lng += 360; }
    out.push([lng, Math.atan2(z, Math.hypot(x, y)) / r]);
  }
  return out;
}
export const bookingSearch = (q: string) => `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(q)}`;
