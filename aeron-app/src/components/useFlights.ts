"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { demoProvider, relayProvider, relayUrl, type Flight } from "@/lib/flights";
import type { View } from "./WorldMap";
/** Polls the chosen source. If the live source fails, the last real positions are kept and marked, never replaced with simulated ones. */
export function useFlights(want: "demo" | "live", view: View | null, paused = false) {
  const [url, setUrl] = useState<string | null>(null), [ready, setReady] = useState(false);
  useEffect(() => { setUrl(relayUrl()); setReady(true); }, []);
  const provider = useMemo(() => (want === "live" && url ? relayProvider(url) : demoProvider), [want, url]);
  const [flights, setFlights] = useState<Flight[]>([]), [ok, setOk] = useState(true), [checked, setChecked] = useState(0), [loading, setLoading] = useState(true);
  const v = useRef(view), trails = useRef(new Map<string, [number, number][]>()), seq = useRef(0);
  v.current = view;
  const area = provider.simulated ? "" : view ? `${view.lat.toFixed(1)},${view.lon.toFixed(1)},${Math.min(250, Math.round(view.radiusNm / 10) * 10)}` : null;
  const tick = useCallback(async () => {
    const x = v.current;
    if (!provider.simulated && !x) return;
    const mine = ++seq.current;
    try {
      const r = await provider.near(x ?? { lat: 0, lon: 0, radiusNm: 250 }, Date.now());
      if (mine !== seq.current) return;
      if (!provider.simulated) for (const f of r.flights) { const t = trails.current.get(f.id) ?? [], p = t[t.length - 1]; if (!p || p[0] !== f.lon || p[1] !== f.lat) trails.current.set(f.id, [...t.slice(-240), [f.lon, f.lat]]); }
      setFlights(r.flights); setOk(!r.stale); setChecked(Date.now());
    } catch { if (mine === seq.current) setOk(false); }
    finally { if (mine === seq.current) setLoading(false); }
  }, [provider]);
  useEffect(() => { setFlights([]); setLoading(true); setOk(true); trails.current.clear(); }, [provider]);
  useEffect(() => {
    if (!ready || paused || area === null) return;
    const first = setTimeout(tick, provider.simulated ? 0 : 350), id = setInterval(() => { if (!document.hidden) tick(); }, provider.intervalMs);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [tick, provider, area, ready, paused]);
  return { flights, ok, checked, loading, provider, hasLive: !!url, ready, trail: (id: string) => trails.current.get(id) };
}
