/**
 * AERON relay. Browsers cannot call adsb.lol directly (it sends no CORS headers), so this passes on one narrow request:
 *   ?lat=41.3&lon=2.1&dist=100   aircraft within `dist` nautical miles (250 at most)
 *   ?callsign=VLG1201            one flight
 *   ?reg=EC-MBS                  one aircraft
 * It needs no key and stores nothing. Answers are shared for 8 seconds so many visitors cost one upstream call.
 * Positions: adsb.lol contributors, Open Database License (ODbL).
 */
const UP = "https://api.adsb.lol/v2", TTL = 8_000, KEEP = 10 * 60_000, MAX = 300;
type Entry = { at: number; body: Record<string, unknown> };
const cache = new Map<string, Entry>(), running = new Map<string, Promise<Entry>>();
const head = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "GET, OPTIONS", "content-type": "application/json" };
const send = (status: number, body: unknown, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { ...head, ...extra } });

export function upstreamPath(p: URLSearchParams): string | null {
  const cs = p.get("callsign")?.toUpperCase(), reg = p.get("reg")?.toUpperCase();
  if (cs) return /^[A-Z0-9]{2,8}$/.test(cs) ? `/callsign/${cs}` : null;
  if (reg) return /^[A-Z0-9-]{2,9}$/.test(reg) ? `/reg/${reg}` : null;
  if (!p.get("lat") || !p.get("lon")) return null;
  const lat = Number(p.get("lat")), lon = Number(p.get("lon")), dist = Number(p.get("dist") ?? 100);
  if (![lat, lon, dist].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  // Rounding lets nearby views share an answer; the radius steps up so the view stays covered.
  return `/point/${lat.toFixed(1)}/${lon.toFixed(1)}/${Math.min(250, Math.max(10, Math.ceil((dist + 5) / 10) * 10))}`;
}
async function load(path: string): Promise<Entry> {
  const r = await fetch(UP + path, { signal: AbortSignal.timeout(8000), headers: { "user-agent": "AERON (bernatpedro.com/aeron)" } });
  if (!r.ok) throw new Error(String(r.status));
  const e = { at: Date.now(), body: await r.json() };
  if (cache.size >= MAX) cache.delete(cache.keys().next().value!);
  cache.set(path, e);
  return e;
}
export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: head });
  if (req.method !== "GET") return send(405, { error: "Use GET" });
  const path = upstreamPath(new URL(req.url).searchParams);
  if (!path) return send(400, { error: "Give lat and lon, a callsign or a reg" });
  const old = cache.get(path);
  if (old && Date.now() - old.at < TTL) return send(200, old.body, { "cache-control": "public, max-age=5" });
  try {
    if (!running.has(path)) running.set(path, load(path).finally(() => running.delete(path)));
    return send(200, (await running.get(path)!).body, { "cache-control": "public, max-age=5" });
  } catch {
    if (old && Date.now() - old.at < KEEP) return send(200, { ...old.body, stale: true });
    return send(502, { error: "The position network is not answering" });
  }
}
const D = (globalThis as { Deno?: { serve(h: typeof handle): void } }).Deno;
D?.serve(handle);
