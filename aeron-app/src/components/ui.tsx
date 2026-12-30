"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { FRESHNESS, type Freshness } from "@/lib/freshness";
import { photoPage, photoSet, photoUrl } from "@/lib/photo";
import type { Photo as P } from "@/lib/types";
import { format, type Quantity, type System } from "@/lib/units";
import { cx, readStore, writeStore } from "@/lib/util";

const Units = createContext<{ system: System; set: (s: System) => void }>({ system: "metric", set: () => {} });
export function UnitsProvider({ children }: { children: React.ReactNode }) {
  const [system, setS] = useState<System>("metric");
  useEffect(() => { if (readStore<string>("units", "metric") === "imperial") setS("imperial"); }, []);
  return <Units.Provider value={{ system, set: (s) => { setS(s); writeStore("units", s); } }}>{children}</Units.Provider>;
}
export const useUnits = () => useContext(Units);
export const None = ({ children = "Not available" }: { children?: React.ReactNode }) => <span className="none">{children}</span>;
export function Val({ q, v }: { q: Quantity; v: number | null | undefined }) { const { system } = useUnits(), t = format(q, v, system); return t ? <span className="num whitespace-nowrap">{t}</span> : <None />; }
export function UnitSwitch() {
  const { system, set } = useUnits();
  return <button className="btn btn-sm" onClick={() => set(system === "metric" ? "imperial" : "metric")} aria-label={`Units: ${system}. Switch to ${system === "metric" ? "imperial" : "metric"}.`}>{system === "metric" ? "Metric" : "Imperial"}</button>;
}
const TONE = { ok: "bg-ok", warn: "bg-warn", idle: "bg-idle", demo: "bg-blue" };
export function Fresh({ state, light }: { state: Freshness; light?: boolean }) {
  const f = FRESHNESS[state];
  return <span className={cx("inline-flex items-center gap-2 text-sm font-medium", light && "text-ink")} title={f.means}><span className={cx("size-2 rounded-full", TONE[f.tone])} aria-hidden="true" />{f.label}</span>;
}
export function Photo({ photo, alt, sizes, className, priority, credit = true, style }: { photo: P; alt: string; sizes: string; className?: string; priority?: boolean; credit?: boolean; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false), ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const i = ref.current; if (i?.complete && i.naturalWidth === 0 && i.currentSrc) setBad(true); }, []);
  return (
    <figure className="relative m-0">
      {bad ? <div className={cx("grid place-items-center bg-surface p-6 text-center text-sm text-mute", className)} role="img" aria-label={alt}>{credit ? "The photograph could not be loaded." : ""}</div>
        // eslint-disable-next-line @next/next/no-img-element -- Wikimedia already serves each size
        : <img ref={ref} src={photoUrl(photo, 960)} srcSet={photoSet(photo)} sizes={sizes} width={photo.w} height={photo.h} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" onError={() => setBad(true)} className={cx("bg-surface object-cover", className)} style={style} />}
      {credit && <figcaption className="mt-2 text-sm text-mute">Photo: <a className="link" href={photoPage(photo)}>{photo.by}</a>, {photo.lic}</figcaption>}
    </figure>
  );
}
export function Select({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: (string | [string, string])[]; className?: string }) {
  return <label className={cx("block", className)}><span className="label">{label}</span><select className="field" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}</select></label>;
}
export function Failed({ what, retry }: { what: string; retry: () => void }) { return <div className="panel p-6" role="alert"><p>{what} could not be loaded. Check your connection and try again.</p><button className="btn btn-sm mt-4" onClick={retry}>Try again</button></div>; }
export const Loading = ({ what }: { what: string }) => <p className="py-12 text-mute" role="status">Loading {what}</p>;
export function PageHead({ title, lead, children }: { title: string; lead?: React.ReactNode; children?: React.ReactNode }) { return <header className="wrap pb-10 pt-12 md:pb-12 md:pt-16"><h1 className="t-1">{title}</h1>{lead && <p className="lead mt-5">{lead}</p>}{children}</header>; }
export function Crumb({ href, children }: { href: string; children: React.ReactNode }) { return <Link href={href} className="link text-mute">{children}</Link>; }
/** Bar that follows a list while items are being picked for comparison. */
export function CompareBar({ picked, max, base, param, onClear }: { picked: { id: string; label: string }[]; max: number; base: string; param: string; onClear: () => void }) {
  if (!picked.length) return null;
  return <div className="sticky bottom-0 z-20 border-t border-line-strong bg-navy" role="region" aria-label="Comparison"><div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-3"><p className="min-w-0 flex-1 truncate"><span className="text-mute">{picked.length} of {max}: </span>{picked.map((p) => p.label).join(", ")}</p><button className="link" onClick={onClear}>Clear</button>{picked.length > 1 ? <Link className="btn btn-solid btn-sm" href={`${base}?${param}=${picked.map((p) => p.id).join(",")}`}>Compare</Link> : <span className="text-mute">Pick one more to compare</span>}</div></div>;
}
