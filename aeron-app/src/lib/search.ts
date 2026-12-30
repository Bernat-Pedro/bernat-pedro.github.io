import { aircraft, airlines, CATEGORY, country } from "./catalog";
import type { Airport } from "./types";
import { fold } from "./util";
export type Hit = { kind: "Flight" | "Registration" | "Aircraft" | "Airport" | "Airline"; title: string; sub: string; code?: string; href: string };
/** 0 means no match. Exact codes beat names that start with the query, which beat names that contain it. */
export function score(q: string, codes: (string | null)[], names: string[]) {
  if (codes.some((c) => c && fold(c) === q)) return 100;
  let best = 0;
  const words = q.split(/\s+/).filter(Boolean);
  for (const [i, raw] of names.entries()) {
    const n = fold(raw), late = i * 4;
    if (n === q) best = Math.max(best, 90 - late);
    else if (n.startsWith(q)) best = Math.max(best, 70 - late);
    else if (n.includes(` ${q}`)) best = Math.max(best, 50 - late);
    else if (q.length > 2 && n.includes(q)) best = Math.max(best, 25 - late);
  }
  if (!best && words.length > 1) { const all = fold(names.join(" ")); if (words.every((w) => all.includes(w))) best = 30; }
  return best;
}
export const airportHref = (code: string) => `/airports/profile/?code=${code}`;
/** Turns VY1201 or VLG 1201 into the callsign form VLG1201. Returns null if it does not look like a flight. */
export function toCallsign(raw: string): string | null {
  const m = /^([A-Z]{3}|[A-Z]\d|\d[A-Z]|[A-Z]{2})\s?-?0*(\d{1,4}[A-Z]{0,2})$/.exec(raw.trim().toUpperCase());
  if (!m) return null;
  if (m[1].length === 3) return m[1] + m[2];
  return (airlines.find((a) => a.iata === m[1])?.icao ?? m[1]) + m[2];
}
export const looksLikeReg = (raw: string) => /^([A-Z0-9]{1,2}-[A-Z0-9]{3,5}|N\d{1,5}[A-Z]{0,2})$/.test(raw.trim().toUpperCase());
export function search(raw: string, airports: Airport[], limit = 12): Hit[] {
  const q = fold(raw.trim());
  if (q.length < 2) return [];
  const out: { s: number; h: Hit }[] = [];
  const cs = toCallsign(raw), up = raw.trim().toUpperCase();
  if (cs) out.push({ s: 95, h: { kind: "Flight", title: cs, sub: "Look up this flight", href: `/tracker/flight/?callsign=${cs}` } });
  if (looksLikeReg(raw)) out.push({ s: 96, h: { kind: "Registration", title: up, sub: "Look up this aircraft", href: `/tracker/flight/?reg=${up}` } });
  for (const a of aircraft) { const s = score(q, a.icao, [a.name, `${a.maker} ${a.name}`, CATEGORY[a.category]]); if (s) out.push({ s: s + 2, h: { kind: "Aircraft", title: `${a.maker} ${a.name}`, sub: CATEGORY[a.category], code: a.icao[0], href: `/aircraft/${a.id}/` } }); }
  for (const a of airlines) { const s = score(q, [a.iata, a.icao], [a.name, country(a.country)]); if (s) out.push({ s: s + 1, h: { kind: "Airline", title: a.name, sub: country(a.country), code: `${a.iata} / ${a.icao}`, href: `/airlines/${a.icao.toLowerCase()}/` } }); }
  for (const a of airports) { const s = score(q, [a.iata, a.icao], [a.city ?? a.name, a.name, country(a.cc)]); if (s) out.push({ s: s + Math.min(9, a.links / 25), h: { kind: "Airport", title: a.name, sub: [a.city, country(a.cc)].filter(Boolean).join(", "), code: a.iata, href: airportHref(a.iata) } }); }
  return out.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.h);
}
