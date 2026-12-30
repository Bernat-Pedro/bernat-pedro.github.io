import { afterEach, describe, expect, it, vi } from "vitest";
import { arc, bearing, distanceKm, along } from "@/lib/geo";
import { ago, format } from "@/lib/units";
import { classify } from "@/lib/freshness";
import { demoAll, demoById, normalise } from "@/lib/flights";
import { looksLikeReg, score, search, toCallsign } from "@/lib/search";
import { surface, toAirport, type Runway } from "@/lib/types";
import { aircraft, airlineOfCallsign, airlines } from "@/lib/catalog";
import { handle, upstreamPath } from "../supabase/functions/aeron-flights/index";
import airportsRaw from "../public/data/airports.json";
import runways from "../public/data/runways.json";
import routes from "../public/data/routes.json";
const airports = (airportsRaw as unknown as Parameters<typeof toAirport>[0][]).map(toAirport);
const at = (c: string) => airports.find((a) => a.iata === c)!;

describe("geography", () => {
  it("measures London to New York", () => expect(distanceKm(at("LHR"), at("JFK"))).toBeCloseTo(5540, -2));
  it("starts and ends an arc at the airports", () => { const p = arc(at("LHR"), at("JFK")); expect(p[0][1]).toBeCloseTo(at("LHR").lat, 3); expect(p[64][0]).toBeCloseTo(at("JFK").lon, 3); });
  it("does not jump across the Pacific", () => { const p = arc(at("HND"), at("LAX")); for (let i = 1; i < p.length; i++) expect(Math.abs(p[i][0] - p[i - 1][0])).toBeLessThan(20); });
  it("bears north-west from London", () => { const b = bearing(at("LHR"), at("JFK")); expect(b).toBeGreaterThan(280); expect(b).toBeLessThan(295); });
  it("halves a track", () => { const m = along(at("LHR"), at("JFK"), .5); expect(distanceKm(at("LHR"), m)).toBeCloseTo(distanceKm(m, at("JFK")), 3); });
});
describe("units", () => {
  it("converts both ways", () => { expect(format("length", 35.8, "imperial")).toBe("117.5 ft"); expect(format("runway", 11000, "metric")).toBe("3,353 m"); expect(format("speed", 460, "metric")).toBe("852 km/h"); expect(format("mass", 78000, "imperial")).toBe("171,961 lb"); });
  it("keeps a missing value missing, and zero a value", () => { expect(format("length", null, "metric")).toBeNull(); expect(format("elevation", 0, "metric")).toBe("0 m"); });
  it("tells ages", () => expect(ago(125000)).toBe("2 min ago"));
});
describe("freshness", () => {
  const b = { simulated: false, positionTime: 0, now: 5000, providerOk: true };
  it("never calls a simulation live", () => expect(classify({ ...b, simulated: true })).toBe("DEMONSTRATION"));
  it("orders the real states", () => { expect(classify(b)).toBe("LIVE"); expect(classify({ ...b, now: 61000 })).toBe("DELAYED"); expect(classify({ ...b, providerOk: false })).toBe("CACHED"); });
});
describe("flights", () => {
  const now = Date.UTC(2026, 11, 30, 12);
  it("simulates sensible, labelled traffic", () => { const f = demoAll(now); expect(f.length).toBeGreaterThan(120); for (const x of f) { expect(x.simulated).toBe(true); expect(x.callsign).toMatch(/^DEMO/); expect(x.reg).toBeNull(); expect(Math.abs(x.lat)).toBeLessThanOrEqual(90); expect(x.alt!).toBeLessThanOrEqual(36000); expect(x.type).toBeTruthy(); } });
  it("moves at the speed it states", () => { const a = demoAll(now).find((f) => f.gs === 460 && f.plan!.progress < .5)!, b = demoById(a.id, now + 60000)!; expect(distanceKm(a, b)).toBeCloseTo(460 * 1.852 / 60, 0); });
  it("rejects unknown demonstration ids", () => { expect(demoById("DEMO999", now)).toBeNull(); expect(demoById("VLG1", now)).toBeNull(); });
  const raw = { hex: "3444da", flight: "VLG3ZG ", r: "EC-MBS", t: "A320", alt_baro: "ground" as const, gs: 19.5, track: 219.38, seen_pos: 2, lat: 41.29, lon: 2.08, category: "A3" };
  it("reads a real record", () => expect(normalise(raw, 10000, "x")).toMatchObject({ callsign: "VLG3ZG", onGround: true, alt: null, vs: null, posTime: 8000, simulated: false }));
  it("drops towers and records without a position", () => { expect(normalise({ ...raw, category: "C0" }, 0, "x")).toBeNull(); expect(normalise({ ...raw, lat: undefined }, 0, "x")).toBeNull(); });
  it("leaves missing fields null", () => expect(normalise({ hex: "a", lat: 1, lon: 1 }, 0, "x")).toMatchObject({ callsign: null, reg: null, type: null, alt: null, gs: null, track: null }));
  it("names an airline only from an airline callsign", () => { expect(airlineOfCallsign("VLG3ZG")?.name).toBe("Vueling"); expect(airlineOfCallsign("FHLNG")).toBeUndefined(); });
});
describe("search", () => {
  it("puts exact codes first", () => { expect(search("BCN", airports)[0].code).toBe("BCN"); expect(search("LEBL", airports)[0].code).toBe("BCN"); expect(search("A20N", airports)[0].title).toContain("A320neo"); });
  it("finds cities and ignores accents", () => { expect(search("sao paulo", airports).some((h) => h.code === "GRU")).toBe(true); expect(search("barcelona", airports)[0].code).toBe("BCN"); });
  it("reads flight numbers", () => { expect(toCallsign("VY1201")).toBe("VLG1201"); expect(toCallsign("ba 0117")).toBe("BAW117"); expect(toCallsign("U2 8001")).toBe("EZY8001"); expect(toCallsign("Paris")).toBeNull(); });
  it("recognises registrations", () => { expect(looksLikeReg("ec-mbs")).toBe(true); expect(looksLikeReg("N860GT")).toBe(true); expect(looksLikeReg("Madrid")).toBe(false); });
  it("returns nothing for nonsense", () => { expect(search("qqzzx", airports)).toEqual([]); expect(score("x", [], ["Airbus"])).toBe(0); });
});
describe("data", () => {
  it("has unique ids", () => { for (const l of [aircraft.map((a) => a.id), airlines.map((a) => a.icao), airports.map((a) => a.iata)]) expect(new Set(l).size).toBe(l.length); });
  it("gives every specification a source", () => { for (const a of aircraft) for (const k of ["length", "span", "height", "mtow", "range", "seats", "maxSeats", "cruiseMach", "maxMach", "ceiling", "firstFlight"] as const) if (a[k] != null) expect(a.src[k], `${a.id} ${k}`).toBeTruthy(); });
  it("keeps specifications plausible", () => { for (const a of aircraft) { expect(a.length).toBeGreaterThan(6); expect(a.length).toBeLessThan(80); expect(a.span ?? 20).toBeLessThan(80); if (a.seats && a.maxSeats) expect(a.maxSeats).toBeGreaterThanOrEqual(a.seats); } });
  it("links hubs, runways and routes to known airports", () => { const k = new Set(airports.map((a) => a.iata)); for (const l of airlines) for (const h of l.hubs) expect(k.has(h)).toBe(true); for (const c of Object.keys(runways)) expect(k.has(c)).toBe(true); for (const [o, d] of Object.entries(routes.from)) { expect(k.has(o)).toBe(true); for (const x of Object.keys(d)) expect(k.has(x)).toBe(true); } });
  it("counts runways consistently", () => { for (const a of airports) expect(a.runways).toBe((runways as unknown as Record<string, Runway[]>)[a.iata]?.length ?? 0); });
  it("names surfaces", () => { expect(surface("ASPH-G")).toBe("Asphalt"); expect(surface("UNK")).toBeNull(); expect(surface("GRE")).toBe("Unpaved"); expect(surface("CONC")).toBe("Concrete"); });
});
describe("relay", () => {
  afterEach(() => vi.unstubAllGlobals());
  const get = (q: string) => handle(new Request(`https://x/f?${q}`));
  it("only passes on the requests it knows", async () => { const p = (q: string) => upstreamPath(new URLSearchParams(q)); expect(p("lat=41.31&lon=2.08&dist=900")).toBe("/point/41.3/2.1/250"); expect(p("callsign=../x")).toBeNull(); expect(p("lat=91&lon=0")).toBeNull(); expect(p("")).toBeNull(); expect((await get("lat=a&lon=b")).status).toBe(400); });
  it("shares one upstream call and marks old answers stale when the network fails", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ ac: [], now: 1 }))); vi.stubGlobal("fetch", f); vi.useFakeTimers();
    await Promise.all([get("callsign=AAA1"), get("callsign=AAA1")]); await get("callsign=AAA1"); expect(f).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(20000); f.mockRejectedValue(new Error("down"));
    expect((await (await get("callsign=AAA1")).json()).stale).toBe(true); expect((await get("callsign=BBB2")).status).toBe(502); vi.useRealTimers();
  });
});
