"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { destById } from "@/data/destinations";
import { experiences } from "@/data/experiences";
import { stays } from "@/data/stays";
import { KIND_LABEL, resolve } from "@/lib/util";
import { LazyMap } from "./LazyMap";
import type { Point } from "./MapView";
export function DestMap({ id }: { id: string }) {
  const d = destById[id], [on, setOn] = useState<string | null>(null);
  const points = useMemo<Point[]>(() => [{ ref: `dest:${id}`, kind: "dest", lat: d.lat, lng: d.lng, title: d.name }, ...stays.filter((s) => s.dest === id).map((s) => ({ ref: `stay:${s.id}`, kind: "stay" as const, lat: s.lat, lng: s.lng, title: s.name })), ...experiences.filter((e) => e.dest === id).map((e) => ({ ref: `exp:${e.id}`, kind: "exp" as const, lat: e.lat, lng: e.lng, title: e.title }))], [id, d]);
  const r = on ? resolve(on) : null;
  return (
    <div>
      <LazyMap label={`Map of ${d.name}`} points={points} active={on} onPick={setOn} inline maxZoom={12} className="h-[26rem] md:h-[32rem]" />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-[.94rem]" aria-live="polite">
        {r ? <p>{KIND_LABEL[r.kind]}: <Link className="link font-medium" href={r.kind === "dest" ? "#top" : r.href}>{r.title}</Link></p> : <>{([["dest", "Destination", "bg-ink"], ["stay", "Stay", "bg-ocean"], ["exp", "Experience", "bg-gold-deep"]] as const).map(([k, t, c]) => <span key={k} className="flex items-center gap-2"><span className={`size-3 rounded-full ${c}`} />{t}</span>)}<span className="text-mute-deep">Select a marker to see what it is. Positions are approximate.</span></>}
      </div>
    </div>
  );
}
