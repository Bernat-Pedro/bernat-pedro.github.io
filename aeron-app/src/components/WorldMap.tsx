"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MLMap, StyleSpecification } from "maplibre-gl";
import type { Flight } from "@/lib/flights";
import { cx } from "@/lib/util";

export type View = { lat: number; lon: number; zoom: number; radiusNm: number };
export type MapDot = { code: string; lat: number; lon: number };
type Props = {
  flights?: Flight[]; selected?: string | null; onSelect?: (id: string | null) => void; onAirport?: (code: string) => void; onView?: (v: View) => void;
  /** Lines: `done` is drawn solid, `ahead` dashed. */
  lines?: { done?: [number, number][]; ahead?: [number, number][] }; airports?: MapDot[]; globe?: boolean; still?: boolean; spin?: boolean;
  fit?: [number, number][] | null; focus?: { lat: number; lon: number; zoom?: number; key: string } | null; start?: { lat: number; lon: number; zoom: number };
  label: string; className?: string; api?: React.RefObject<MapApi | null>;
};
export type MapApi = { zoomIn(): void; zoomOut(): void; reset(): void };
/** Country rings that cross the date line jump from 180 to -180, which fills half the map. This keeps longitudes continuous and adds a shifted copy. */
export function unwrap(fcIn: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection {
  const ring = (r: GeoJSON.Position[]) => { let o = 0; const out = r.map((p, i) => { if (i) { const d = p[0] - r[i - 1][0]; if (d > 180) o -= 360; else if (d < -180) o += 360; } return [p[0] + o, p[1]]; }); return o === 0 ? out : r; };
  const move = (poly: GeoJSON.Position[][], d: number) => poly.map((r) => r.map((p) => [p[0] + d, p[1]]));
  return { ...fcIn, features: fcIn.features.map((f) => {
    if (f.geometry?.type !== "Polygon" && f.geometry?.type !== "MultiPolygon") return f;
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    const coordinates = polys.flatMap((p) => { const q = p.map(ring), xs = q[0].map((c) => c[0]); return [q, ...(Math.max(...xs) > 180 ? [move(q, -360)] : []), ...(Math.min(...xs) < -180 ? [move(q, 360)] : [])]; });
    return { ...f, geometry: { type: "MultiPolygon" as const, coordinates } };
  }) };
}
const LAND = "#1b3049", SEA = "#0b1727";

/** OpenFreeMap streets in AERON colours. If they cannot be reached, a bundled outline map is used instead. */
async function loadStyle(): Promise<{ style: StyleSpecification; full: boolean }> {
  try {
    const r = await fetch("https://tiles.openfreemap.org/styles/dark", { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("style");
    const s = (await r.json()) as StyleSpecification;
    for (const l of s.layers) {
      if (l.type === "background") l.paint = { "background-color": LAND };
      else if (l.type === "fill" && l.id === "water") l.paint = { "fill-color": SEA, "fill-antialias": false };
      else if (l.type === "fill" && /landcover|landuse/.test(l.id)) l.paint = { "fill-color": "#20374f", "fill-opacity": 0.5 };
      else if (l.type === "line" && /highway|road/.test(l.id)) l.paint = { ...l.paint, "line-color": "#2f4a66" };
      else if (l.type === "line" && /boundary/.test(l.id)) l.paint = { ...l.paint, "line-color": "#4a6480" };
      else if (l.type === "line" && /aeroway/.test(l.id)) l.paint = { ...l.paint, "line-color": "#9baec1" };
      else if (l.type === "symbol") l.paint = { ...l.paint, "text-color": "#9baec1", "text-halo-color": "#0a1422", "text-halo-width": 1 };
    }
    return { style: s, full: true };
  } catch {
    const [{ feature }, topo] = await Promise.all([import("topojson-client"), import("world-atlas/countries-50m.json")]);
    const t = topo.default as unknown as Parameters<typeof feature>[0];
    const data = unwrap(feature(t, t.objects.countries) as unknown as GeoJSON.FeatureCollection);
    return { full: false, style: { version: 8, sources: { land: { type: "geojson", data, attribution: "Natural Earth" } }, layers: [{ id: "sea", type: "background", paint: { "background-color": SEA } }, { id: "land", type: "fill", source: "land", paint: { "fill-color": LAND, "fill-antialias": false } }, { id: "borders", type: "line", source: "land", paint: { "line-color": "#35506c", "line-width": 0.7 } }] } };
  }
}
function icon(color: string, edge: string, heli: boolean) {
  const n = 60, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d")!; g.translate(n / 2, n / 2); g.scale(1.12, 1.12); g.fillStyle = color; g.strokeStyle = edge; g.lineWidth = 3; g.lineJoin = "round";
  const p = new Path2D(heli ? "M0-13C5-13 5-2 2 4L1.500 17H-1.500L-2 4C-5-2-5-13 0-13Z" : "M0-21C2.500-21 3.200-16 3.200-12V-6L21 7V11L3.200 5.500V13L8 17V20L0 17.800-8 20V17L-3.200 13V5.500L-21 11V7L-3.200-6V-12C-3.200-16-2.500-21 0-21Z");
  g.stroke(p); g.fill(p);
  if (heli) { g.strokeStyle = color; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-14, -20); g.lineTo(14, 8); g.moveTo(14, -20); g.lineTo(-14, 8); g.stroke(); }
  return g.getImageData(0, 0, n, n);
}
function bubble(text: string) {
  const n = 76, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d")!; g.beginPath(); g.arc(n / 2, n / 2, 31, 0, 7); g.fillStyle = "#172a40"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#64b5d9"; g.stroke();
  g.fillStyle = "#fff"; g.font = `500 ${text.length > 3 ? 22 : 27}px "Geist Variable", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, n / 2, n / 2 + 2);
  return g.getImageData(0, 0, n, n);
}
const fc = (features: GeoJSON.Feature[]): GeoJSON.FeatureCollection => ({ type: "FeatureCollection", features });
const line = (c: [number, number][] | undefined, kind: string): GeoJSON.Feature[] => (c && c.length > 1 ? [{ type: "Feature", properties: { kind }, geometry: { type: "LineString", coordinates: c } }] : []);
const point = (f: Flight): GeoJSON.Feature => ({ type: "Feature", properties: { id: f.id, r: f.track ?? 0, i: f.heli ? "heli" : "plane", g: f.onGround ? 1 : 0 }, geometry: { type: "Point", coordinates: [f.lon, f.lat] } });

export default function WorldMap(props: Props) {
  const { flights = [], selected, lines, airports, globe, still, spin, fit, focus, start, label, className, api } = props;
  const box = useRef<HTMLDivElement>(null), map = useRef<MLMap | null>(null), cb = useRef(props), last = useRef(""), fitted = useRef("");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"), [full, setFull] = useState(true);
  cb.current = props;
  useEffect(() => {
    let dead = false, raf = 0;
    (async () => {
      const [ml, s] = await Promise.all([import("maplibre-gl"), loadStyle()]);
      if (dead || !box.current) return;
      const M = ((ml as unknown as { default?: typeof ml }).default ?? ml) as typeof ml, o = cb.current, home = { ...(o.start ?? { lat: 30, lon: 10, zoom: 1.6 }) };
      if (o.spin) home.zoom = Math.log2((0.92 * Math.min(box.current.clientWidth, box.current.clientHeight) * Math.PI) / 512 / Math.cos((home.lat * Math.PI) / 180)); // the whole globe fits its box
      setFull(s.full);
      const m = new M.Map({ container: box.current, style: s.style, center: [home.lon, home.lat], zoom: home.zoom, minZoom: 0.4, maxZoom: 15, interactive: !o.still, attributionControl: { compact: true }, pitchWithRotate: false, maxPitch: 0 });
      map.current = m;
      if (api) api.current = { zoomIn: () => m.zoomIn(), zoomOut: () => m.zoomOut(), reset: () => m.easeTo({ center: [home.lon, home.lat], zoom: home.zoom, bearing: 0 }) };
      m.on("styleimagemissing", (e) => { if (e.id.startsWith("n-") && !m.hasImage(e.id)) m.addImage(e.id, bubble(e.id.slice(2)), { pixelRatio: 2 }); });
      m.once("style.load", () => {
        if (dead) return;
        if (cb.current.globe) m.setProjection({ type: "globe" });
        m.addImage("plane", icon("#e8edf2", "#0a1422", false), { pixelRatio: 2 }); m.addImage("heli", icon("#e8edf2", "#0a1422", true), { pixelRatio: 2 });
        m.addImage("plane-on", icon("#64b5d9", "#ffffff", false), { pixelRatio: 2 }); m.addImage("heli-on", icon("#64b5d9", "#ffffff", true), { pixelRatio: 2 });
        for (const id of ["lines", "airports", "sel"]) m.addSource(id, { type: "geojson", data: fc([]) });
        m.addSource("flights", { type: "geojson", data: fc([]), cluster: !cb.current.still, clusterMaxZoom: 4, clusterRadius: 34, clusterMinPoints: 4 });
        m.addLayer({ id: "ahead", type: "line", source: "lines", filter: ["==", ["get", "kind"], "ahead"], paint: { "line-color": "#64b5d9", "line-width": 1.6, "line-dasharray": [2, 2.5], "line-opacity": 0.8 } });
        m.addLayer({ id: "done", type: "line", source: "lines", filter: ["==", ["get", "kind"], "done"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#64b5d9", "line-width": 2.6 } });
        m.addLayer({ id: "airports", type: "circle", source: "airports", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 1.6, 6, 4.5], "circle-color": "#0a1422", "circle-stroke-color": "#9baec1", "circle-stroke-width": 1.3 } });
        m.addLayer({ id: "flights", type: "symbol", source: "flights", filter: ["!", ["has", "point_count"]], layout: { "icon-image": ["get", "i"], "icon-rotate": ["get", "r"], "icon-rotation-alignment": "map", "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-size": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 5, 0.72, 10, 1] }, paint: { "icon-opacity": ["case", ["==", ["get", "g"], 1], 0.55, 1] } });
        m.addLayer({ id: "clusters", type: "symbol", source: "flights", filter: ["has", "point_count"], layout: { "icon-image": ["concat", "n-", ["to-string", ["get", "point_count"]]], "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-size": 0.86 } });
        m.addLayer({ id: "sel", type: "symbol", source: "sel", layout: { "icon-image": ["concat", ["get", "i"], "-on"], "icon-rotate": ["get", "r"], "icon-rotation-alignment": "map", "icon-allow-overlap": true, "icon-size": ["interpolate", ["linear"], ["zoom"], 1, 0.85, 8, 1.15] } });
        const view = () => { const c = m.getCenter().wrap(), b = m.getBounds(), h = Math.max(Math.abs(b.getNorth() - c.lat) * 60, (Math.abs(b.getEast() - b.getWest()) / 2) * 60 * Math.cos((c.lat * Math.PI) / 180)); cb.current.onView?.({ lat: c.lat, lon: c.lng, zoom: m.getZoom(), radiusNm: h }); };
        m.on("moveend", view); view();
        if (!cb.current.still) {
          m.on("click", async (e) => {
            const r = 9, hit = m.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ["sel", "flights", "clusters", "airports"] })[0];
            if (!hit) { cb.current.onSelect?.(null); return; }
            if (hit.layer.id === "clusters") { const z = await (m.getSource("flights") as GeoJSONSource).getClusterExpansionZoom(hit.properties.cluster_id); m.easeTo({ center: (hit.geometry as GeoJSON.Point).coordinates as [number, number], zoom: z + 0.3 }); }
            else if (hit.layer.id === "airports") cb.current.onAirport?.(hit.properties.code);
            else cb.current.onSelect?.(hit.properties.id);
          });
          for (const l of ["flights", "clusters", "airports"]) { m.on("mouseenter", l, () => { m.getCanvas().style.cursor = "pointer"; }); m.on("mouseleave", l, () => { m.getCanvas().style.cursor = ""; }); }
        }
        if (cb.current.spin && !matchMedia("(prefers-reduced-motion: reduce)").matches) { let t0 = 0; const turn = (t: number) => { const dt = t0 ? Math.min(60, t - t0) : 0; t0 = t; if (!document.hidden) { const c = m.getCenter(); m.jumpTo({ center: [c.lng + dt * 0.0016, c.lat] }); } raf = requestAnimationFrame(turn); }; raf = requestAnimationFrame(turn); }
        setState("ready");
      });
    })().catch(() => { if (dead) return; setState("error"); const h = cb.current.start ?? { lat: 48.5, lon: 3, zoom: 6 }; cb.current.onView?.({ ...h, radiusNm: 240 }); /* no map to look at, but the flight list still needs an area */ });
    return () => { dead = true; cancelAnimationFrame(raf); map.current?.remove(); map.current = null; };
  }, [api]);
  const put = (id: string, f: GeoJSON.Feature[]) => (map.current?.getSource(id) as GeoJSONSource | undefined)?.setData(fc(f));
  useEffect(() => { if (state !== "ready") return; put("flights", flights.filter((f) => f.id !== selected).map(point)); put("sel", flights.filter((f) => f.id === selected).map(point)); }, [flights, selected, state]);
  useEffect(() => { if (state === "ready") put("lines", [...line(lines?.ahead, "ahead"), ...line(lines?.done, "done")]); }, [lines, state]);
  useEffect(() => { if (state === "ready") put("airports", (airports ?? []).map((a) => ({ type: "Feature", properties: { code: a.code }, geometry: { type: "Point", coordinates: [a.lon, a.lat] } }))); }, [airports, state]);
  useEffect(() => { if (state === "ready") map.current?.setProjection({ type: globe ? "globe" : "mercator" }); }, [globe, state]);
  useEffect(() => { if (state === "error" && focus) cb.current.onView?.({ lat: focus.lat, lon: focus.lon, zoom: focus.zoom ?? 6, radiusNm: 240 }); }, [focus, state]);
  useEffect(() => { if (state !== "ready" || !focus || focus.key === last.current) return; last.current = focus.key; const m = map.current!; m.easeTo({ center: [focus.lon, focus.lat], zoom: focus.zoom ?? Math.max(m.getZoom(), 4), duration: 900 }); }, [focus, state]);
  useEffect(() => {
    if (state !== "ready" || !fit?.length || fitted.current === JSON.stringify(fit)) return;
    fitted.current = JSON.stringify(fit);
    const xs = fit.map((p) => p[0]), ys = fit.map((p) => p[1]);
    map.current!.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 56, maxZoom: 8, animate: false });
  }, [fit, state]);
  return (
    <div className={cx("relative isolate overflow-hidden bg-[#0b1727]", className)} role="region" aria-label={label}>
      <div ref={box} className="!absolute inset-0" />
      {state === "loading" && <p className="absolute inset-0 grid place-items-center text-mute" role="status">Loading map</p>}
      {state === "error" && <p className="absolute inset-0 grid place-items-center p-8 text-center text-mute" role="alert">This browser could not draw the map, because WebGL is unavailable or switched off.{props.onSelect && " The flight list still works."}</p>}
      {state === "ready" && !full && !still && <p className="absolute bottom-3 left-3 z-10 rounded-[3px] bg-midnight/85 px-2.5 py-1 text-sm text-mute">Outline map. Detailed tiles are not reachable right now.</p>}
    </div>
  );
}
