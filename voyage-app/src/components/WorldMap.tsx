"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { destinations } from "@/data/destinations";
import { experiences } from "@/data/experiences";
import { stays } from "@/data/stays";
import { useStore } from "@/lib/store";
import { arc, cx, has, KIND_LABEL, monthsText, resolve } from "@/lib/util";
import { AddToTrip, SaveButton } from "./actions";
import MapViewLazy from "next/dynamic";
import type { Point } from "./MapView";
import { Photo } from "./Photo";
import { SeasonLine } from "./Season";
import { OnQuery } from "./Query";
const MapView = MapViewLazy(() => import("./MapView"), { ssr: false });

const ALL: Point[] = [
  ...destinations.map((d): Point => ({ ref: `dest:${d.id}`, kind: "dest", lat: d.lat, lng: d.lng, title: d.name })),
  ...stays.map((s): Point => ({ ref: `stay:${s.id}`, kind: "stay", lat: s.lat, lng: s.lng, title: s.name })),
  ...experiences.map((e): Point => ({ ref: `exp:${e.id}`, kind: "exp", lat: e.lat, lng: e.lng, title: e.title })),
];
export function WorldMap() {
  const s = useStore();
  const [show, setShow] = useState({ dest: true, stay: false, exp: false }), [saved, setSaved] = useState(false), [trip, setTrip] = useState(""), [q, setQ] = useState(""), [on, setOn] = useState<string | null>(null), [focus, setFocus] = useState<{ lat: number; lng: number; zoom: number } | null>(null), [list, setList] = useState(false);
  const t = s.trips.find((x) => x.id === trip);
  const { points, route } = useMemo(() => {
    if (t) {
      const refs = [...new Set([...t.dests.map((d) => `dest:${d}`), ...t.items.filter((i) => i.ref).map((i) => i.ref!)])];
      const stops = t.dests.map((d) => resolve(`dest:${d}`)!).filter(Boolean);
      return { points: ALL.filter((p) => refs.includes(p.ref)).map((p) => ({ ...p, saved: s.saves.includes(p.ref as never), label: p.kind === "dest" ? String(t.dests.indexOf(p.ref.slice(5)) + 1) : undefined })), route: stops.slice(1).map((b, i) => arc(stops[i], b)) };
    }
    return { points: ALL.filter((p) => (saved ? s.saves.includes(p.ref as never) : show[p.kind])).map((p) => ({ ...p, saved: s.saves.includes(p.ref as never) })), route: [] };
  }, [s.saves, show, saved, t]);
  const hits = useMemo(() => q.trim() ? ALL.filter((p) => { const r = resolve(p.ref)!; return has(`${r.title} ${r.sub} ${r.dest.name} ${r.dest.country} ${r.dest.continent}`, q); }).slice(0, 8) : [], [q]);
  const go = (ref: string) => { const r = resolve(ref)!; if (!t && !saved) setShow((x) => ({ ...x, [r.kind]: true })); else if (!points.some((p) => p.ref === ref)) { setTrip(""); setSaved(false); setShow((x) => ({ ...x, [r.kind]: true })); } setFocus({ lat: r.lat, lng: r.lng, zoom: r.kind === "dest" ? 8 : 12 }); setOn(ref); setQ(""); setList(false); };
  const r = on ? resolve(on) : null;
  const chip = (a: boolean) => cx("min-h-10 shrink-0 border px-3.5 text-[.94rem]", a ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink");
  return (
    <div className="flex h-[calc(100dvh-8.6rem)] min-h-[32rem] sm:h-[calc(100dvh-7rem)] flex-col">
      <OnQuery onQuery={(p) => { const id = p.get("trip"); if (id) setTrip(id); const at = p.get("at"); if (at && resolve(at)) go(at); }} />
      <h1 className="sr-only">World map</h1>
      <div className="z-20 flex flex-wrap items-center gap-2 border-b border-line bg-ivory px-4 py-3">
        <div className="relative w-full sm:w-72"><input type="search" className="field !min-h-10 !py-1.5" aria-label="Search the map" placeholder="Country, city or place" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) go(hits[0].ref); }} />
          {q.trim() && <ul className="absolute inset-x-0 top-full z-30 border border-line bg-white shadow-lg">{hits.length ? hits.map((h) => { const x = resolve(h.ref)!; return <li key={h.ref}><button type="button" className="block w-full px-3 py-2 text-left hover:bg-ivory" onClick={() => go(h.ref)}>{x.title}<span className="block text-sm text-mute-deep">{KIND_LABEL[x.kind]}, {x.kind === "dest" ? x.sub : x.dest.name}</span></button></li>; }) : <li className="px-3 py-3 text-mute-deep">Nothing on the map matches that.</li>}</ul>}</div>
        <div className="flex max-w-full gap-2 overflow-x-auto" role="group" aria-label="Show on map">
          {([["dest", "Destinations"], ["stay", "Stays"], ["exp", "Experiences"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={!t && !saved && show[k]} className={chip(!t && !saved && show[k])} onClick={() => { setFocus(null); if (t || saved) { setTrip(""); setSaved(false); setShow({ dest: k === "dest", stay: k === "stay", exp: k === "exp" }); } else setShow({ ...show, [k]: !show[k] }); }}>{l}</button>)}
          <button type="button" aria-pressed={saved && !t} className={chip(saved && !t)} onClick={() => { setTrip(""); setFocus(null); setSaved(!saved || !!t); }}>Saved ({s.saves.length})</button>
          <button type="button" aria-pressed={list} className={chip(list)} onClick={() => setList(!list)}>List</button>
        </div>
        {s.trips.length > 0 && <label className="flex items-center gap-2 text-[.94rem] sm:ml-auto">Trip<select className="field !min-h-10 !w-auto !py-1.5" value={trip} onChange={(e) => { setTrip(e.target.value); setFocus(null); setOn(null); }}><option value="">None</option>{s.trips.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}
      </div>
      <div className="relative flex-1">
        <MapView label="World map of VOYAGE places" points={points} route={route} active={on} onPick={(x) => { setOn(x); setList(false); }} focus={focus} onFail={() => setList(true)} className="!absolute inset-0" />
        {!points.length && <p className="absolute left-1/2 top-6 z-10 -translate-x-1/2 bg-white px-4 py-2">{saved ? "You have not saved any places yet." : "Choose what to show above."}</p>}
        {list && <div className="absolute inset-y-0 left-0 z-20 w-full overflow-y-auto border-r border-line bg-ivory p-5 sm:w-96"><h2 className="t-h3 mb-3">{points.length} on the map</h2><ul className="divide-y divide-line">{points.map((p) => { const x = resolve(p.ref)!; return <li key={p.ref}><button type="button" className="w-full py-2.5 text-left hover:text-ocean-deep" onClick={() => go(p.ref)}>{x.title}<span className="block text-sm text-mute-deep">{x.kind === "dest" ? x.sub : x.dest.name}</span></button></li>; })}</ul></div>}
        {r && !list && <aside aria-label={r.title} className="absolute inset-x-3 bottom-3 z-20 max-h-[calc(100%-1.5rem)] overflow-y-auto bg-ivory shadow-[0_6px_30px_rgb(32_35_33/.25)] sm:inset-x-auto sm:left-5 sm:top-5 sm:bottom-auto sm:w-[22rem]">
          <div className="relative"><Photo id={r.photo} sizes="360px" max={960} className="h-32 w-full sm:h-52" /><button type="button" className="icon-btn absolute right-2 top-2 bg-white" aria-label="Close panel" onClick={() => setOn(null)}><X size={18} /></button></div>
          <div className="p-5"><p className="text-[.94rem] text-mute-deep">{KIND_LABEL[r.kind]}{r.kind !== "dest" && ` in ${r.dest.name}`}</p><h2 className="t-h3 mt-1">{r.title}</h2><p className="text-mute-deep">{r.sub}</p>
            {r.kind === "dest" && <><p className="mt-3 hidden sm:block">{r.dest.line}</p><p className="mt-3 flex items-center gap-3 text-[.94rem]"><SeasonLine months={r.dest.months} />{monthsText(r.dest.months, true)}</p></>}
            <div className="mt-4 flex flex-wrap items-center gap-2"><AddToTrip item={r.ref} compact /><SaveButton item={r.ref} className="border border-line" /><Link className="link ml-auto" href={r.href}>Read more</Link></div></div>
        </aside>}
      </div>
    </div>
  );
}
