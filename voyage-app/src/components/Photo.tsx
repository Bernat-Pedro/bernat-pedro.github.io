"use client";
import { useEffect, useRef, useState } from "react";
import { photos, photoSet, photoUrl, type PhotoId } from "@/data/photos";
import { cx } from "@/lib/util";

type Props = { id: PhotoId; sizes: string; className?: string; priority?: boolean; decorative?: boolean; max?: number; position?: string };
export function Photo({ id, sizes, className, priority, decorative, max = 1920, position }: Props) {
  const m = photos[id];
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { setBad(false); const i = ref.current; if (i?.complete && i.naturalWidth === 0 && i.currentSrc) setBad(true); }, [id]);
  if (bad) return <div role="img" aria-label={m.alt} className={cx("grid place-items-center bg-sand p-4 text-center text-sm text-mute-deep", className)}>{m.alt}</div>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Wikimedia already serves each size, so the browser picks from srcset.
    <img ref={ref} src={photoUrl(id, 960)} srcSet={photoSet(id, max)} sizes={sizes} width={m.w} height={m.h} alt={decorative ? "" : m.alt}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" onError={() => setBad(true)}
      className={cx("bg-sand object-cover", className)} style={position ? { objectPosition: position } : undefined} />
  );
}
