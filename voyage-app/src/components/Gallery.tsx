"use client";
import { useState } from "react";
import { photos, type PhotoId } from "@/data/photos";
import { cx } from "@/lib/util";
import { Photo } from "./Photo";
export function Gallery({ ids }: { ids: PhotoId[] }) {
  const [i, setI] = useState(0);
  return <div><Photo id={ids[i]} sizes="(min-width:1024px) 62vw, 100vw" priority className="aspect-[3/2] w-full" /><p className="mt-3 text-[.94rem] text-mute-deep" aria-live="polite">{photos[ids[i]].alt}</p>
    {ids.length > 1 && <ul className="mt-3 flex flex-wrap gap-3">{ids.map((id, n) => <li key={id}><button type="button" aria-label={`Show photo: ${photos[id].alt}`} aria-current={n === i} onClick={() => setI(n)} className={cx("block border-2 p-0.5", n === i ? "border-gold" : "border-transparent hover:border-line")}><Photo id={id} decorative max={330} sizes="110px" className="h-16 w-24" /></button></li>)}</ul>}</div>;
}
