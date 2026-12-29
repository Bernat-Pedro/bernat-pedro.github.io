"use client";
import Link from "next/link";
import { useState } from "react";
import { destinations, STYLES, type Style } from "@/data/destinations";
import type { PhotoId } from "@/data/photos";
import { cx } from "@/lib/util";
import { Photo } from "./Photo";
const SHOW: Record<Style, PhotoId> = { beach: "borabora", culture: "marrakech", mountain: "dolomites", city: "singapore", adventure: "patagonia-towers", romance: "positano", nature: "serengeti" };
export function StylePicker() {
  const [on, setOn] = useState<Style>("mountain");
  const near = destinations.filter((d) => d.styles.includes(on));
  return (
    <div className="grid items-stretch gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
      <ul className="self-center">{(Object.keys(STYLES) as Style[]).map((k) => (
        <li key={k} className="border-b border-line first:border-t"><Link href={`/explore/?style=${k}`} onMouseEnter={() => setOn(k)} onFocus={() => setOn(k)} className={cx("serif flex items-baseline justify-between gap-4 py-3.5 text-[clamp(1.6rem,2.6vw,2.3rem)] leading-tight transition-colors", on === k ? "text-ink" : "text-mute-deep")}>{STYLES[k]}<span className="font-sans text-[.94rem] text-mute-deep">{destinations.filter((d) => d.styles.includes(k)).length} places</span></Link></li>
      ))}</ul>
      <figure className="hidden lg:block"><div className="relative h-[34rem] overflow-hidden">{(Object.keys(STYLES) as Style[]).map((k) => <Photo key={k} id={SHOW[k]} decorative={k !== on} sizes="50vw" className={cx("absolute inset-0 h-full w-full transition-opacity duration-500", k === on ? "opacity-100" : "opacity-0")} />)}</div><figcaption className="mt-3 text-mute-deep">{near.slice(0, 4).map((d) => d.name).join(", ")}</figcaption></figure>
    </div>
  );
}
