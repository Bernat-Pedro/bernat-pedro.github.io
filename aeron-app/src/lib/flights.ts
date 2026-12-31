import demoJson from "@/data/demo.json";
import { aircraftById } from "./catalog";
import { along, bearing, type LL } from "./geo";

export type Flight = {
  id: string; callsign: string | null; reg: string | null; type: string | null; lat: number; lon: number; onGround: boolean;
  alt: number | null; gs: number | null; track: number | null; vs: number | null; posTime: number; simulated: boolean; source: string; heli: boolean;
  plan?: { from: string; to: string; a: LL; b: LL; progress: number; km: number; aircraftId: string };
};
/** Every flight source implements this, so a provider can be replaced without touching the interface. */
export type FlightProvider = { id: string; name: string; simulated: boolean; intervalMs: number; near(v: { lat: number; lon: number; radiusNm: number }, now: number): Promise<{ flights: Flight[]; stale: boolean }>; find?(q: { callsign?: string; reg?: string }): Promise<Flight | null> };

// ---------- Demonstration ----------
type Track = [string, string, number, number, number, number, string, number];
const tracks = demoJson as unknown as Track[];
const SLOW = 300 * 1.852, FAST = 460 * 1.852, EDGE = 200, CRUISE_FT = 36000;
/** Where simulated flight i is at time `now`. A pure function of the clock, so every visitor sees the same demonstration. */
export function demoFlight(i: number, now: number): Flight | null {
  const [from, to, la, lo, lb, lob, ac, km] = tracks[i];
  const a = { lat: la, lon: lo }, b = { lat: lb, lon: lob };
  const edgeH = EDGE / SLOW, total = 2 * edgeH + (km - 2 * EDGE) / FAST, cycle = total + 0.75;
  const t = (now / 3_600_000 + i * 1.618) % cycle;
  if (t > total) return null; // turning round on the ground
  const done = t < edgeH ? t * SLOW : t > total - edgeH ? km - (total - t) * SLOW : EDGE + (t - edgeH) * FAST;
  const f = Math.min(1, Math.max(0, done / km)), p = along(a, b, f), near = Math.min(done, km - done), climbing = done < EDGE, edge = near < EDGE;
  const type = aircraftById(ac)?.icao[0] ?? null, id = `DEMO${String(i + 1).padStart(3, "0")}`;
  return {
    id, callsign: id, reg: null, type, lat: p.lat, lon: p.lon, onGround: false, alt: Math.round((edge ? (near / EDGE) * CRUISE_FT : CRUISE_FT) / 25) * 25, gs: edge ? 300 : 460,
    track: f < 0.999 ? bearing(p, b) : bearing(a, b), vs: edge ? (climbing ? 1 : -1) * Math.round(CRUISE_FT / (edgeH * 60)) : 0, posTime: now, simulated: true, source: "AERON demonstration", heli: false,
    plan: { from, to, a, b, progress: f, km, aircraftId: ac },
  };
}
export const demoAll = (now: number) => tracks.map((_, i) => demoFlight(i, now)).filter((f): f is Flight => !!f);
export const demoById = (id: string, now: number) => { const i = Number(/^DEMO(\d{3})$/.exec(id)?.[1]) - 1; return tracks[i] ? demoFlight(i, now) : null; };
export const demoProvider: FlightProvider = { id: "demo", name: "AERON demonstration", simulated: true, intervalMs: 2000, near: async (_v, now) => ({ flights: demoAll(now), stale: false }) };

// ---------- adsb.lol, through the relay ----------
export type RawAircraft = { hex?: string; flight?: string; r?: string; t?: string; lat?: number; lon?: number; alt_baro?: number | "ground"; gs?: number; track?: number; true_heading?: number; baro_rate?: number; geom_rate?: number; seen_pos?: number; category?: string };
/** Converts one readsb-style record. Missing fields stay null. Records without a position, and ground vehicles, are dropped. */
export function normalise(x: RawAircraft, now: number, source: string): Flight | null {
  if (!x.hex || typeof x.lat !== "number" || typeof x.lon !== "number" || /^C/.test(x.category ?? "") || x.t === "TWR") return null;
  const ground = x.alt_baro === "ground";
  return {
    id: x.hex, callsign: x.flight?.trim() || null, reg: x.r?.trim() || null, type: x.t?.trim() || null, lat: x.lat, lon: x.lon, onGround: ground,
    alt: ground ? null : typeof x.alt_baro === "number" ? x.alt_baro : null, gs: x.gs ?? null, track: x.track ?? x.true_heading ?? null, vs: ground ? null : (x.baro_rate ?? x.geom_rate ?? null),
    posTime: now - (x.seen_pos ?? 0) * 1000, simulated: false, source, heli: x.category === "A7",
  };
}
type Feed = { ac?: RawAircraft[]; now?: number; stale?: boolean; source?: string };
/** Networks the relay may answer from. Each must be credited with a link. */
export const NETWORK: Record<string, string> = { "adsb.lol": "https://adsb.lol", "adsb.fi": "https://adsb.fi" };
export function relayProvider(url: string): FlightProvider {
  const call = async (q: Record<string, string>) => {
    const r = await fetch(`${url}?${new URLSearchParams(q)}`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`Relay answered ${r.status}`);
    const j = (await r.json()) as Feed, t = j.now ?? Date.now();
    return { flights: (j.ac ?? []).map((x) => normalise(x, t, j.source && NETWORK[j.source] ? j.source : "adsb.lol")).filter((f): f is Flight => !!f), stale: !!j.stale };
  };
  return {
    id: "adsb.lol", name: "adsb.lol", simulated: false, intervalMs: 10000,
    near: (v) => call({ lat: v.lat.toFixed(2), lon: v.lon.toFixed(2), dist: String(Math.min(250, Math.max(10, Math.ceil(v.radiusNm)))) }),
    find: async (q) => (await call(q.callsign ? { callsign: q.callsign } : { reg: q.reg ?? "" })).flights[0] ?? null,
  };
}
declare global { interface Window { AERON_CONFIG?: { relayUrl?: string } } }
export const relayUrl = () => (typeof window !== "undefined" && /^https:\/\//.test(window.AERON_CONFIG?.relayUrl ?? "") ? window.AERON_CONFIG!.relayUrl!.replace(/\/$/, "") : null);

// ---------- adsbdb: which route a callsign normally flies, and who a registration belongs to ----------
export type RouteInfo = { callsign: string; iata: string | null; airline: { name: string; icao: string } | null; from: Place; to: Place };
export type Place = { iata: string; name: string; city: string; country: string; lat: number; lon: number };
export type RegInfo = { reg: string; type: string; icaoType: string; maker: string; owner: string; hex: string };
type DbPlace = { iata_code: string; name: string; municipality: string; country_name: string; latitude: number; longitude: number };
const place = (p: DbPlace): Place => ({ iata: p.iata_code, name: p.name, city: p.municipality, country: p.country_name, lat: p.latitude, lon: p.longitude });
async function db(path: string) {
  const r = await fetch(`https://api.adsbdb.com/v0/${path}`, { signal: AbortSignal.timeout(9000) });
  if (r.status === 404 || r.status === 400) return null;
  if (!r.ok) throw new Error(`adsbdb answered ${r.status}`);
  return (await r.json()).response;
}
export async function lookupRoute(callsign: string): Promise<RouteInfo | null> {
  const f = (await db(`callsign/${encodeURIComponent(callsign)}`))?.flightroute;
  return f?.origin && f?.destination ? { callsign: f.callsign_icao ?? f.callsign, iata: f.callsign_iata ?? null, airline: f.airline ? { name: f.airline.name, icao: f.airline.icao } : null, from: place(f.origin), to: place(f.destination) } : null;
}
export async function lookupReg(reg: string): Promise<RegInfo | null> {
  const a = (await db(`aircraft/${encodeURIComponent(reg)}`))?.aircraft;
  return a ? { reg: a.registration, type: a.type, icaoType: a.icao_type, maker: a.manufacturer, owner: a.registered_owner, hex: a.mode_s } : null;
}
