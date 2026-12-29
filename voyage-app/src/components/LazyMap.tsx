"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type MapViewT from "./MapView";
import { cx } from "@/lib/util";
const MapView = dynamic(() => import("./MapView"), { ssr: false });
/** Downloads the map code only when the map is about to scroll into view. */
export function LazyMap(p: ComponentProps<typeof MapViewT>) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setOn(true); o.disconnect(); } }, { rootMargin: "300px" }); if (ref.current) o.observe(ref.current); return () => o.disconnect(); }, []);
  return <div ref={ref} className={cx("relative bg-[#c9d5d8]", p.className)}>{on && <MapView {...p} className="!absolute inset-0 h-full w-full" />}</div>;
}
