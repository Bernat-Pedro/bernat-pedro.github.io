"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Globe, Layers, List, Map as MapIcon, Maximize, Minus, Plus, RotateCcw, X } from "lucide-react";
import { aircraftByType, airlineOfCallsign, aircraft } from "@/lib/catalog";
import { useAirports } from "@/lib/data";
import { FRESHNESS } from "@/lib/freshness";
import { NETWORK, type Flight } from "@/lib/flights";
import { arc } from "@/lib/geo";
import { airportHref } from "@/lib/search";
import { cx, fold, plural } from "@/lib/util";
import { Ends, Facts, freshOf, phase, typeName, useRoute } from "./flightbits";
import { Fresh, None, Select, Val } from "./ui";
import { useFlights } from "./useFlights";
import type { MapApi, View } from "./WorldMap";
const WorldMap = dynamic(() => import("./WorldMap"), { ssr: false, loading: () => <p className="grid h-full place-items-center text-mute">Loading map</p> });

const AREAS: Record<string, { box: [number, number, number, number]; lat: number; lon: number; zoom: number }> = {
  World: { box: [-180, -90, 180, 90], lat: 30, lon: 10, zoom: 1.6 }, Europe: { box: [-25, 34, 45, 72], lat: 50, lon: 10, zoom: 3.6 }, "North America": { box: [-170, 14, -50, 75], lat: 42, lon: -97, zoom: 3 }, "South America": { box: [-85, -57, -33, 14], lat: -18, lon: -58, zoom: 2.9 },
  Africa: { box: [-20, -36, 53, 37], lat: 3, lon: 19, zoom: 2.8 }, "Middle East": { box: [33, 11, 63, 42], lat: 27, lon: 48, zoom: 4 }, Asia: { box: [60, -11, 150, 56], lat: 27, lon: 103, zoom: 2.8 }, Oceania: { box: [110, -50, 180, 0], lat: -26, lon: 142, zoom: 3.1 },
};
/** Live positions load around the centre of the map, so the live map opens close in, over busy airspace. */
const LIVE_START = { lat: 48.5, lon: 3, zoom: 6 };
const LEVELS: [string, string][] = [["all", "Any altitude"], ["ground", "On the ground"], ["low", "Below 10,000 ft"], ["mid", "10,000 to 30,000 ft"], ["high", "Above 30,000 ft"]];
const CATS = [...new Set(aircraft.map((a) => a.category))];
export function Tracker() {
  const router = useRouter(), api = useRef<MapApi | null>(null), root = useRef<HTMLDivElement>(null);
  const [want, setWant] = useState<"demo" | "live">("live"), [view, setView] = useState<View | null>(null), [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState(""), [area, setArea] = useState("World"), [level, setLevel] = useState("all"), [cat, setCat] = useState("all"), [op, setOp] = useState("all");
  const [globe, setGlobe] = useState(false), [dots, setDots] = useState(false), [path, setPath] = useState(true), [panel, setPanel] = useState<"none" | "layers">("none"), [tab, setTab] = useState<"map" | "list">("map"), [now, setNow] = useState(0);
  const [focus, setFocus] = useState<{ lat: number; lon: number; zoom?: number; key: string } | null>(null);
  const live = useFlights(want, view), { flights, provider, ok, checked } = live, simulated = provider.simulated;
  useEffect(() => { const f = () => setNow(Date.now()); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);
  useEffect(() => { const p = new URLSearchParams(location.search), la = p.get("lat"), lo = p.get("lon"); if (la && lo && Number.isFinite(+la) && Number.isFinite(+lo)) setFocus({ lat: +la, lon: +lo, zoom: 8, key: `at${la},${lo}` }); if (p.get("flight")) setSel(p.get("flight")); }, []);
  useEffect(() => { setOp("all"); if (!simulated && !new URLSearchParams(location.search).get("lat")) setFocus({ ...LIVE_START, key: `live${Date.now()}` }); }, [simulated]);
  const ap = useAirports(dots), dotList = useMemo(() => (dots && ap.state === "ok" ? ap.data.filter((a) => a.size === 3).map((a) => ({ code: a.iata, lat: a.lat, lon: a.lon })) : []), [dots, ap]);
  const ops = useMemo(() => { const m = new Map<string, string>(); for (const f of flights) { const a = f.simulated ? undefined : airlineOfCallsign(f.callsign); if (a) m.set(a.icao, a.name); } return [...m].sort((a, b) => a[1].localeCompare(b[1])); }, [flights]);
  const shown = useMemo(() => {
    const [w, s, e, n] = AREAS[area].box, k = fold(q.trim());
    return flights.filter((f) => f.id === sel || ((area === "World" || (f.lon >= w && f.lon <= e && f.lat >= s && f.lat <= n))
      && (level === "all" || (level === "ground" ? f.onGround : !f.onGround && f.alt != null && (level === "low" ? f.alt < 10000 : level === "mid" ? f.alt >= 10000 && f.alt <= 30000 : f.alt > 30000)))
      && (cat === "all" || (cat === "Helicopter" ? f.heli || aircraftByType(f.type)?.category === cat : aircraftByType(f.type)?.category === cat)) && (op === "all" || airlineOfCallsign(f.callsign)?.icao === op)
      && (!k || fold([f.callsign, f.reg, f.type, typeName(f.type), f.plan?.from, f.plan?.to, airlineOfCallsign(f.callsign)?.name].filter(Boolean).join(" ")).includes(k))));
  }, [flights, area, level, cat, op, q, sel]);
  const cur = flights.find((f) => f.id === sel) ?? null, route = useRoute(cur && !cur.simulated ? cur.callsign : null);
  const lines = useMemo(() => {
    if (!cur || !path) return undefined;
    if (cur.plan) return { done: arc(cur.plan.a, cur), ahead: arc(cur, cur.plan.b) };
    return { done: live.trail(cur.id), ahead: route.state === "ok" && route.data ? arc(cur, route.data.to) : undefined };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cur changes with every update
  }, [cur, path, route.state]);
  const pick = (id: string | null, move = false) => { setSel(id); const f = flights.find((x) => x.id === id); if (f && move) { setFocus({ lat: f.lat, lon: f.lon, key: `${id}${Date.now()}` }); setTab("map"); } };
  const state = !flights.length && simulated ? "DEMONSTRATION" : simulated ? "DEMONSTRATION" : !ok ? "CACHED" : "LIVE";
  const wide = !simulated && !!view && view.radiusNm > 260;
  return (
    <div ref={root} className="relative flex h-[calc(100dvh-4rem-1px)] flex-col bg-midnight lg:grid lg:grid-cols-[23rem_1fr]">
      <h1 className="sr-only">Flight tracker</h1>
      <aside className={cx("min-h-0 flex-col border-line lg:flex lg:border-r", tab === "list" ? "flex flex-1" : "hidden")} aria-label="Flights">
        <div className="space-y-3 border-b border-line p-4">
          <input className="field" type="search" placeholder={simulated ? "Filter by airport, aircraft or number" : "Filter by callsign, airline or type"} aria-label="Filter flights" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Region" value={area} onChange={(v) => { setArea(v); setFocus({ ...AREAS[v], key: v + Date.now() }); }} options={Object.keys(AREAS)} />
            <Select label="Altitude" value={level} onChange={setLevel} options={LEVELS} />
            <Select label="Category" value={cat} onChange={setCat} options={[["all", "All aircraft"], ...CATS.map((c): [string, string] => [c, c])]} />
            {!simulated && <Select label="Airline" value={op} onChange={setOp} options={[["all", "All airlines"], ...ops]} />}
          </div>
        </div>
        <p className="border-b border-line px-4 py-2.5 text-sm text-mute" role="status">{live.loading ? "Loading flights" : `${plural(shown.length, simulated ? "simulated flight" : "aircraft", simulated ? "simulated flights" : "aircraft")}${shown.length > 150 ? ", first 150 listed" : ""}`}</p>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {shown.slice(0, 150).map((f) => <Row key={f.id} f={f} on={f.id === sel} pick={() => pick(f.id, true)} />)}
          {!live.loading && !shown.length && <li className="p-4 text-mute">{flights.length ? "No flight matches these filters." : wide ? "Zoom in to load live positions." : "No aircraft are being received here."}{flights.length > 0 && <button className="link ml-2" onClick={() => { setQ(""); setArea("World"); setLevel("all"); setCat("all"); setOp("all"); }}>Clear filters</button>}</li>}
        </ul>
      </aside>
      <div className={cx("relative min-h-0 flex-1", tab === "list" && "hidden lg:block")}>
        <WorldMap className="h-full" label="Flight map" flights={shown} selected={sel} onSelect={pick} onView={setView} onAirport={(c) => router.push(airportHref(c))} lines={lines} airports={dotList} globe={globe} focus={focus} api={api} />
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-3">
          <div className="panel pointer-events-auto max-w-[19rem] px-3.5 py-2.5">
            {live.ready && <><Fresh state={state} /><p className="mt-1 text-sm text-mute">{simulated ? (want === "live" && !live.hasLive ? "These flights are simulated. Real positions are not connected yet." : "These flights are simulated between real airports.") : !ok ? "The position network is not answering. Showing the last positions received." : wide ? "Live positions load within 250 nautical miles of the centre. Zoom in to fill the view." : checked ? <>Positions from <a className="link" href={NETWORK[flights[0]?.source ?? "adsb.lol"]}>{flights[0]?.source ?? "adsb.lol"}</a>, refreshed every 10 seconds.</> : "Connecting to the position network."}</p>
            {live.hasLive ? <button className="link mt-1.5 text-sm" onClick={() => { setWant(simulated ? "live" : "demo"); setSel(null); }}>{simulated ? "Switch to live positions" : "Switch to demonstration"}</button> : <Link href="/methodology/" className="link mt-1.5 inline-block text-sm">How this works</Link>}</>}
          </div>
          <div className="panel pointer-events-auto flex flex-col" role="group" aria-label="Map controls">
            {([[Plus, "Zoom in", () => api.current?.zoomIn()], [Minus, "Zoom out", () => api.current?.zoomOut()], [RotateCcw, "Reset map", () => { setArea("World"); if (simulated) api.current?.reset(); else setFocus({ ...LIVE_START, key: `live${Date.now()}` }); }], [Globe, globe ? "Show flat map" : "Show globe", () => setGlobe((g) => !g)], [Layers, "Layers and legend", () => setPanel((p) => (p === "layers" ? "none" : "layers"))], [Maximize, "Full screen", () => { if (document.fullscreenElement) document.exitFullscreen(); else root.current?.requestFullscreen?.().catch(() => {}); }]] as const).map(([I, t, f]) => <button key={t} className={cx("icon-btn", ((t === "Show flat map") || (t === "Layers and legend" && panel === "layers")) && "text-blue", t === "Full screen" && "hidden sm:grid")} aria-label={t} title={t} aria-expanded={t === "Layers and legend" ? panel === "layers" : undefined} onClick={f}><I size={19} /></button>)}
          </div>
        </div>
        {panel === "layers" && <div className="panel absolute right-[4.4rem] top-3 z-20 w-64 p-4"><h2 className="text-base">Layers</h2>{([["Large airports", dots, setDots], ["Path of selected flight", path, setPath]] as const).map(([t, v, s]) => <label key={t} className="mt-2.5 flex items-center gap-2.5"><input type="checkbox" className="size-4 accent-blue" checked={v} onChange={(e) => s(e.target.checked)} />{t}</label>)}
          <h2 className="mt-5 text-base">Legend</h2><ul className="mt-2 space-y-1.5 text-sm text-mute"><li>An aircraft points the way it is heading.</li><li>A ringed number groups nearby aircraft. Select it to zoom in.</li><li>Faded aircraft are on the ground.</li><li>The solid line has been flown. The dashed line is the shortest path to the destination, not the filed route.</li>{Object.values(FRESHNESS).filter((f) => f.label !== "Historical").map((f) => <li key={f.label}><b className="font-medium text-ice">{f.label}:</b> {f.means}</li>)}</ul></div>}
        {cur && <section className="panel absolute inset-x-2 bottom-2 z-10 max-h-[52%] overflow-y-auto p-4 sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-[9.200rem] sm:max-h-[calc(100%-10rem)] sm:w-[21.500rem] sm:p-5" aria-label={`Flight ${cur.callsign ?? cur.id}`}>
          <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><h2 className="code text-2xl tracking-normal">{cur.callsign ?? cur.reg ?? "No callsign"}</h2><p className="mt-1 flex flex-wrap gap-x-4 text-sm text-mute"><Fresh state={freshOf(cur, ok, now)} />{phase(cur)}</p></div><button className="icon-btn -mr-2 -mt-1.5" aria-label="Close flight" onClick={() => setSel(null)}><X size={19} /></button></div>
          <div className="my-4">{cur.plan ? <Ends from={{ iata: cur.plan.from, city: "Origin" }} to={{ iata: cur.plan.to, city: "Destination" }} /> : route.state === "ok" && route.data ? <><Ends from={route.data.from} to={route.data.to} /><p className="mt-2 text-sm text-mute">Usual route for this callsign, from adsbdb. Today’s flight may differ.</p></> : <p className="text-sm text-mute">{route.state === "loading" ? "Looking up the route" : "Route not available for this callsign."}</p>}</div>
          <Facts f={cur} ok={ok} now={now} />
          <div className="mt-4 flex gap-2"><Link className="btn btn-solid btn-sm flex-1" href={cur.simulated ? `/tracker/flight/?demo=${cur.id}` : cur.callsign ? `/tracker/flight/?callsign=${cur.callsign}` : `/tracker/flight/?reg=${cur.reg ?? ""}`}>Flight page</Link><button className="btn btn-sm" onClick={() => pick(cur.id, true)}>Centre</button></div>
        </section>}
      </div>
      <div className="grid grid-cols-2 border-t border-line lg:hidden" role="group" aria-label="View">{([["map", "Map", MapIcon], ["list", "List and filters", List]] as const).map(([k, t, I]) => <button key={k} aria-pressed={tab === k} className={cx("flex items-center justify-center gap-2 py-3.5", tab === k ? "text-blue" : "text-mute")} onClick={() => setTab(k)}><I size={18} aria-hidden="true" />{t}</button>)}</div>
    </div>
  );
}
function Row({ f, on, pick }: { f: Flight; on: boolean; pick: () => void }) {
  return <li><button onClick={pick} aria-pressed={on} className={cx("grid w-full grid-cols-[1fr_auto] gap-x-3 border-b border-line px-4 py-2.5 text-left hover:bg-navy", on && "bg-surface")}><span className="code">{f.callsign ?? f.reg ?? f.id}</span><span className="text-right">{f.onGround ? "Ground" : <Val q="altitude" v={f.alt} />}</span><span className="truncate text-sm text-mute">{f.plan ? `${f.plan.from} to ${f.plan.to}` : (airlineOfCallsign(f.callsign)?.name ?? f.reg ?? "")}</span><span className="text-right text-sm text-mute">{typeName(f.type) ?? f.type ?? <None>Type unknown</None>}</span></button></li>;
}
