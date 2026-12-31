/**
 * AERON relay. Browsers cannot call the position networks directly (they send no CORS headers), so this passes on one narrow request:
 *   ?lat=41.3&lon=2.1&dist=100   aircraft within `dist` nautical miles (250 at most)
 *   ?callsign=VLG1201            one flight
 *   ?reg=EC-MBS                  one aircraft
 * It needs no key and stores nothing. Answers are shared for 8 seconds so many visitors cost one upstream call.
 * adsb.lol (Open Database License) is asked first, twice. If it refuses, adsb.fi is asked once.
 * adsb.fi is for personal, non-commercial use, must be credited with a link, and allows one request a second.
 */
const TTL = 8_000, KEEP = 10 * 60_000, MAX = 300, UA = "AERON (bernatpedro.com/aeron)";
type Raw = Record<string, unknown>;
type Body = { ac: Raw[]; now: number; source: string; stale?: boolean };
type Entry = { at: number; body: Body };
export type Query = { kind: "point"; lat: string; lon: string; dist: number } | { kind: "callsign" | "reg"; value: string };
const cache = new Map<string, Entry>(), running = new Map<string, Promise<Entry>>();
let fiFree = 0;
const head = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "GET, OPTIONS", "content-type": "application/json" };
const send = (status: number, body: unknown, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { ...head, ...extra } });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function parse(p: URLSearchParams): Query | null {
  const cs = p.get("callsign")?.toUpperCase(), reg = p.get("reg")?.toUpperCase();
  if (cs) return /^[A-Z0-9]{2,8}$/.test(cs) ? { kind: "callsign", value: cs } : null;
  if (reg) return /^[A-Z0-9-]{2,9}$/.test(reg) ? { kind: "reg", value: reg } : null;
  if (!p.get("lat") || !p.get("lon")) return null;
  const lat = Number(p.get("lat")), lon = Number(p.get("lon")), dist = Number(p.get("dist") ?? 100);
  if (![lat, lon, dist].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  // Rounding lets nearby views share an answer; the radius steps up so the view stays covered.
  return { kind: "point", lat: lat.toFixed(1), lon: lon.toFixed(1), dist: Math.min(250, Math.max(10, Math.ceil((dist + 5) / 10) * 10)) };
}
const lol = (q: Query) => "https://api.adsb.lol/v2" + (q.kind === "point" ? `/point/${q.lat}/${q.lon}/${q.dist}` : `/${q.kind}/${q.value}`);
const fi = (q: Query) => "https://opendata.adsb.fi/api" + (q.kind === "point" ? `/v3/lat/${q.lat}/lon/${q.lon}/dist/${q.dist}` : `/v2/${q.kind === "reg" ? "registration" : "callsign"}/${q.value}`);

/** Keeps only the fields AERON shows. A full answer over a busy city is several times larger. */
const FIELDS = ["hex", "flight", "r", "t", "lat", "lon", "alt_baro", "gs", "track", "true_heading", "baro_rate", "geom_rate", "seen_pos", "category"];
async function ask(url: string, source: string): Promise<Body> {
  const r = await fetch(url, { signal: AbortSignal.timeout(7000), headers: { "user-agent": UA } });
  if (!r.ok) throw new Error(`${source} ${r.status}`);
  const j = await r.json(), list = (j.ac ?? j.aircraft) as Raw[] | undefined;
  if (!Array.isArray(list)) throw new Error(`${source} unexpected answer`);
  const now = typeof j.now === "number" ? (j.now < 1e11 ? j.now * 1000 : j.now) : Date.now();
  return { ac: list.map((a) => Object.fromEntries(FIELDS.filter((k) => a[k] !== undefined).map((k) => [k, a[k]]))), now, source };
}
async function load(key: string, q: Query): Promise<Entry> {
  let body: Body | null = null;
  for (let i = 0; i < 2 && !body; i++) {
    if (i) await wait(500);
    body = await ask(lol(q), "adsb.lol").catch((e) => { console.warn(String(e)); return null; });
  }
  if (!body) {
    const at = Math.max(Date.now(), fiFree); // one request a second to adsb.fi
    if (at - Date.now() > 4000) throw new Error("backup is busy");
    fiFree = at + 1100;
    await wait(at - Date.now());
    body = await ask(fi(q), "adsb.fi");
  }
  const e = { at: Date.now(), body };
  if (cache.size >= MAX) cache.delete(cache.keys().next().value!);
  cache.set(key, e);
  return e;
}
export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: head });
  if (req.method !== "GET") return send(405, { error: "Use GET" });
  const q = parse(new URL(req.url).searchParams);
  if (!q) return send(400, { error: "Give lat and lon, a callsign or a reg" });
  const key = lol(q), old = cache.get(key);
  if (old && Date.now() - old.at < TTL) return send(200, old.body, { "cache-control": "public, max-age=5" });
  try {
    if (!running.has(key)) running.set(key, load(key, q).finally(() => running.delete(key)));
    return send(200, (await running.get(key)!).body, { "cache-control": "public, max-age=5" });
  } catch (e) {
    console.warn(String(e));
    if (old && Date.now() - old.at < KEEP) return send(200, { ...old.body, stale: true });
    return send(502, { error: "The position networks are not answering" });
  }
}
const D = (globalThis as { Deno?: { serve(h: typeof handle): void } }).Deno;
D?.serve(handle);
