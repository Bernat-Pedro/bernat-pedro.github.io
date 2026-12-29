"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker, StyleSpecification } from "maplibre-gl";
import { cx } from "@/lib/util";

export type Point = { ref: string; kind: "dest" | "stay" | "exp"; lat: number; lng: number; title: string; label?: string; saved?: boolean };
type Props = { points: Point[]; route?: [number, number][][]; active?: string | null; onPick?: (ref: string) => void; className?: string; inline?: boolean; focus?: { lat: number; lng: number; zoom: number } | null; label: string; maxZoom?: number; onFail?: () => void };

const WATER = "#c9d5d8", LAND = "#f3efe7";
/** Street-level map from OpenFreeMap (no key needed). If it cannot be reached, a plain world map bundled with the site is used. */
async function loadStyle(): Promise<{ style: StyleSpecification; streets: boolean }> {
  try {
    const r = await fetch("https://tiles.openfreemap.org/styles/positron", { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("style");
    const style = (await r.json()) as StyleSpecification;
    for (const l of style.layers) {
      if (l.type === "background") l.paint = { ...l.paint, "background-color": LAND };
      if (l.type === "fill" && /^water/.test(l.id)) l.paint = { ...l.paint, "fill-color": WATER };
    }
    return { style, streets: true };
  } catch {
    const [{ feature }, topo] = await Promise.all([import("topojson-client"), import("world-atlas/countries-50m.json")]);
    const t = topo.default as unknown as Parameters<typeof feature>[0];
    const data = feature(t, t.objects.countries) as unknown as GeoJSON.FeatureCollection;
    return { streets: false, style: { version: 8, sources: { land: { type: "geojson", data, attribution: "Natural Earth" } }, layers: [{ id: "sea", type: "background", paint: { "background-color": WATER } }, { id: "land", type: "fill", source: "land", paint: { "fill-color": LAND } }, { id: "borders", type: "line", source: "land", paint: { "line-color": "#b9b2a2", "line-width": 0.7 } }] } };
  }
}

export default function MapView({ points, route = [], active, onPick, className, inline, focus, label, maxZoom = 9, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null), map = useRef<MLMap | null>(null), marks = useRef(new Map<string, { m: Marker; el: HTMLButtonElement }>());
  const lib = useRef<typeof import("maplibre-gl") | null>(null), pick = useRef(onPick), fail = useRef(onFail), fitted = useRef("");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"), [streets, setStreets] = useState(true);
  pick.current = onPick;
  fail.current = onFail;

  useEffect(() => {
    let dead = false;
    const store = marks.current;
    (async () => {
      const [ml, s] = await Promise.all([import("maplibre-gl"), loadStyle()]);
      if (dead || !box.current) return;
      const M = ((ml as unknown as { default?: typeof ml }).default ?? ml) as typeof ml;
      lib.current = M;
      setStreets(s.streets);
      const m = new M.Map({ container: box.current, style: s.style, center: [15, 25], zoom: 1.3, minZoom: 0.8, maxZoom: 17, cooperativeGestures: inline, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false });
      m.touchZoomRotate.disableRotation();
      m.addControl(new M.NavigationControl({ showCompass: false }), "bottom-right");
      map.current = m;
      m.once("style.load", () => { if (!dead) setState("ready"); });
    })().catch(() => { if (!dead) { setState("error"); fail.current?.(); } });
    return () => { dead = true; store.clear(); map.current?.remove(); map.current = null; };
  }, [inline]);

  useEffect(() => {
    const m = map.current, M = lib.current;
    if (state !== "ready" || !m || !M) return;
    const keep = new Set(points.map((p) => p.ref));
    for (const [k, v] of marks.current) if (!keep.has(k)) { v.m.remove(); marks.current.delete(k); }
    for (const p of points) {
      let v = marks.current.get(p.ref);
      if (!v) {
        const el = document.createElement("button");
        el.type = "button"; el.className = "marker";
        el.addEventListener("click", (e) => { e.stopPropagation(); pick.current?.(p.ref); });
        v = { el, m: new M.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m) };
        marks.current.set(p.ref, v);
      }
      v.el.dataset.kind = p.kind; v.el.dataset.saved = String(!!p.saved); v.el.dataset.active = String(active === p.ref);
      v.el.textContent = p.label ?? ""; v.el.setAttribute("aria-label", p.title); v.el.title = p.title;
    }
  }, [points, active, state]);

  useEffect(() => {
    const m = map.current;
    if (state !== "ready" || !m) return;
    const data: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: route.map((c) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: c } })) };
    const src = m.getSource("route") as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined;
    if (src?.setData) src.setData(data);
    else { m.addSource("route", { type: "geojson", data }); m.addLayer({ id: "route", type: "line", source: "route", layout: { "line-cap": "round" }, paint: { "line-color": "#526f7b", "line-width": 2.5, "line-dasharray": [1.2, 1.8] } }); }
  }, [route, state]);

  useEffect(() => {
    const m = map.current, M = lib.current;
    if (state !== "ready" || !m || !M) return;
    if (focus) { m.flyTo({ center: [focus.lng, focus.lat], zoom: focus.zoom, essential: false }); return; }
    const key = points.map((p) => p.ref).sort().join();
    if (!points.length || key === fitted.current) return;
    const first = !fitted.current, near = streets ? maxZoom : Math.min(maxZoom, 5); // the outline map has nothing to show closer in
    fitted.current = key;
    if (points.length === 1) { m.jumpTo({ center: [points[0].lng, points[0].lat], zoom: near }); return; }
    const b = new M.LngLatBounds();
    points.forEach((p) => b.extend([p.lng, p.lat]));
    m.fitBounds(b, { padding: Math.min(60, m.getContainer().clientWidth / 8), maxZoom: near, animate: !first });
  }, [points, focus, state, maxZoom, streets]);

  return (
    <div className={cx("relative isolate overflow-hidden bg-[#c9d5d8]", className)} role="region" aria-label={label}>
      <div ref={box} className="!absolute inset-0" />
      {state === "loading" && <p className="absolute inset-0 grid place-items-center" role="status">Loading map</p>}
      {state === "error" && <p className="absolute inset-0 grid place-items-center p-8 text-center" role="alert">This browser could not draw the map, because WebGL is unavailable or switched off.</p>}
      {state === "ready" && !streets && <p className="absolute left-3 top-3 z-10 bg-white/95 px-3 py-1.5 text-sm">Outline map. Street detail is unavailable right now.</p>}
    </div>
  );
}
