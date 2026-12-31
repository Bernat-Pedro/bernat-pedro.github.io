"use client";
import Link from "next/link";
import { aircraftByType, airlineOfCallsign } from "@/lib/catalog";
import { classify } from "@/lib/freshness";
import { lookupRoute, NETWORK, type Flight, type Place, type RouteInfo } from "@/lib/flights";
import { compass } from "@/lib/geo";
import { airportHref } from "@/lib/search";
import { ago } from "@/lib/units";
import { useLoad, type Load } from "@/lib/data";
import { Fresh, None, Val } from "./ui";

export const typeName = (t: string | null) => { const a = aircraftByType(t); return a ? `${a.maker} ${a.name}` : null; };
export const phase = (f: Flight) => (f.onGround ? "On the ground" : f.vs == null ? null : f.vs > 300 ? "Climbing" : f.vs < -300 ? "Descending" : "Level");
export const freshOf = (f: Flight, ok: boolean, now: number) => classify({ simulated: f.simulated, positionTime: f.posTime, now, providerOk: ok });
export function useRoute(callsign: string | null): Load<RouteInfo | null> { return useLoad(callsign && /^[A-Z]{3}\d/.test(callsign) ? `route:${callsign}` : null, () => lookupRoute(callsign!)); }
export function Facts({ f, ok, now }: { f: Flight; ok: boolean; now: number }) {
  const ac = aircraftByType(f.type), al = f.simulated ? undefined : airlineOfCallsign(f.callsign);
  const rows: [string, React.ReactNode][] = [
    ["Altitude", f.onGround ? "On the ground" : <Val key="a" q="altitude" v={f.alt} />], ["Ground speed", <Val key="s" q="speed" v={f.gs} />],
    ["Heading", f.track == null ? <None key="h" /> : `${Math.round(f.track)}° ${compass(f.track)}`], ["Vertical speed", <Val key="v" q="climb" v={f.vs} />],
    ["Aircraft", ac ? <Link key="t" className="link" href={`/aircraft/${ac.id}/`}>{ac.maker} {ac.name}</Link> : f.type ? <span key="t" className="code">{f.type}</span> : <None key="t" />],
    ["Registration", f.reg ? <span key="r" className="code">{f.reg}</span> : <None key="r">{f.simulated ? "None (simulated)" : undefined}</None>],
    ["Operator", al ? <Link key="o" className="link" href={`/airlines/${al.icao.toLowerCase()}/`}>{al.name}</Link> : <None key="o">{f.simulated ? "None (simulated)" : undefined}</None>],
    ["Position", <span key="p" className="num">{Math.abs(f.lat).toFixed(2)}° {f.lat >= 0 ? "N" : "S"}, {Math.abs(f.lon).toFixed(2)}° {f.lon >= 0 ? "E" : "W"}</span>],
    ["Position time", f.simulated ? "Computed now" : ago(now - f.posTime)],
    ["Source", f.simulated ? "AERON simulation" : <a key="src" className="link" href={NETWORK[f.source]}>{f.source}</a>],
  ];
  return <dl className="grid grid-cols-2 gap-x-5">{rows.map(([k, v]) => <div key={k} className="row py-2.5"><dt className="text-sm text-mute">{k}</dt><dd className="mt-0.5 min-w-0 break-words">{v}</dd></div>)}</dl>;
}
export function Ends({ from, to }: { from: Pick<Place, "iata" | "city">; to: Pick<Place, "iata" | "city"> }) {
  return <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">{([from, to] as const).map((p, i) => <Link key={i} href={airportHref(p.iata)} className={i ? "order-3 text-right" : ""}><span className="block text-3xl font-medium tracking-tight">{p.iata}</span><span className="block text-sm text-mute">{p.city}</span></Link>)}<svg viewBox="0 0 80 12" className="order-2 w-16 text-blue sm:w-20" aria-label="to" role="img"><path d="M0 9C24 1 52 1 74 7M68 2.500 75 7.500 67 10" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></div>;
}
export { Fresh };
