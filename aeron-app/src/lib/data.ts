"use client";
import { useEffect, useState } from "react";
import { BASE } from "./util";
import type { Airport, RoutesFile, Runway } from "./types";
import { toAirport } from "./types";

const cache = new Map<string, Promise<unknown>>();
export function getJson<T>(url: string, ms = 20000): Promise<T> {
  if (!cache.has(url)) cache.set(url, fetch(url, { signal: AbortSignal.timeout(ms) }).then((r) => { if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status }); return r.json(); }).catch((e) => { cache.delete(url); throw e; }));
  return cache.get(url) as Promise<T>;
}
export type Load<T> = { state: "idle" | "loading" } | { state: "ok"; data: T } | { state: "error"; status?: number };
export function useLoad<T>(key: string | null, load: () => Promise<T>): Load<T> & { retry: () => void } {
  const [v, set] = useState<Load<T>>({ state: key ? "loading" : "idle" }), [n, setN] = useState(0);
  useEffect(() => {
    if (!key) { set({ state: "idle" }); return; }
    let on = true;
    set({ state: "loading" });
    load().then((data) => on && set({ state: "ok", data }), (e) => on && set({ state: "error", status: e?.status }));
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key identifies the request
  }, [key, n]);
  return { ...v, retry: () => setN((x) => x + 1) };
}
let airports: Promise<Airport[]> | null = null;
export const loadAirports = () => (airports ??= getJson<Parameters<typeof toAirport>[0][]>(`${BASE}/data/airports.json`).then((a) => a.map(toAirport)).catch((e) => { airports = null; throw e; }));
export const useAirports = (on = true) => useLoad<Airport[]>(on ? "airports" : null, loadAirports);
export const useRunways = () => useLoad("runways", () => getJson<Record<string, Runway[]>>(`${BASE}/data/runways.json`));
export const useRoutes = () => useLoad("routes", () => getJson<RoutesFile>(`${BASE}/data/routes.json`));
