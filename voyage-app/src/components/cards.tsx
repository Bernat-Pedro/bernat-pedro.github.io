"use client";
import Link from "next/link";
import type { Destination } from "@/data/destinations";
import type { Stay } from "@/data/stays";
import { PRICE_BANDS } from "@/data/stays";
import type { Experience } from "@/data/experiences";
import type { Collection } from "@/data/collections";
import { readingTime, type Article } from "@/data/journal";
import { destById } from "@/data/destinations";
import { costText, cx, fmtDay, KIND_LABEL, resolve } from "@/lib/util";
import { Photo } from "./Photo";
import { SeasonLine } from "./Season";
import { AddToTrip, SaveButton } from "./actions";

export function DestCard({ d, ratio = "aspect-[4/5]", sizes = "(min-width:1024px) 30vw, (min-width:640px) 46vw, 92vw", level: H = "h3" }: { d: Destination; ratio?: string; sizes?: string; level?: "h2" | "h3" }) {
  return (
    <article className="group relative">
      <div className={cx("relative overflow-hidden", ratio)}>
        <Photo id={d.photo} sizes={sizes} decorative className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" />
        <SaveButton item={`dest:${d.id}`} className="absolute right-3 top-3 z-10" />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <H className="t-h3"><Link href={`/explore/${d.id}/`} className="after:absolute after:inset-0">{d.name}</Link></H>
        <SeasonLine months={d.months} />
      </div>
      <p className="mt-1 text-mute-deep">{d.country}</p>
      <p className="mt-2 max-w-[42ch]">{d.line}</p>
    </article>
  );
}
export function StayCard({ s, className, level: H = "h3" }: { s: Stay; className?: string; level?: "h2" | "h3" }) {
  const d = destById[s.dest];
  return (
    <article className={cx("group relative", className)}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo id={s.photo} sizes="(min-width:1024px) 32vw, (min-width:640px) 46vw, 90vw" decorative className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" />
        <SaveButton item={`stay:${s.id}`} className="absolute right-3 top-3 z-10" />
        {!s.real && <span className="absolute bottom-0 left-0 bg-white/95 px-3 py-1.5 text-[.82rem]">Photo shows the area</span>}
      </div>
      <H className="t-h3 mt-4"><Link href={`/stays/${s.id}/`} className="after:absolute after:inset-0">{s.name}</Link></H>
      <p className="mt-1 text-mute-deep">{s.place}, {d.country}</p>
      <p className="mt-2 max-w-[44ch]">{s.line}</p>
      <p className="mt-2 text-[.94rem]">{PRICE_BANDS[s.band]} a night <span className="text-mute-deep">(estimate)</span></p>
    </article>
  );
}
export function ExpCard({ e, wide }: { e: Experience; wide?: boolean }) {
  const d = destById[e.dest];
  return (
    <article id={e.id} className="flex scroll-mt-28 flex-col">
      <div className={cx("relative overflow-hidden", wide ? "aspect-[16/10]" : "aspect-[4/3]")}>
        <Photo id={e.photo} sizes="(min-width:1024px) 32vw, (min-width:640px) 46vw, 92vw" className="h-full w-full" />
        <SaveButton item={`exp:${e.id}`} className="absolute right-3 top-3" />
      </div>
      <h3 className="t-h3 mt-4">{e.title}</h3>
      <p className="mt-1 text-mute-deep">{e.place}, <Link className="link" href={`/explore/${d.id}/`}>{d.name}</Link></p>
      <p className="mt-2">{e.text}</p>
      <dl className="mb-4 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[.94rem]">
        <div className="flex gap-1.5"><dt className="text-mute-deep">Allow</dt><dd>{e.hours}</dd></div>
        <div className="flex gap-1.5"><dt className="text-mute-deep">Estimate</dt><dd>{costText(e.cost)}</dd></div>
      </dl>
      <AddToTrip item={`exp:${e.id}`} compact className="mt-auto self-start" />
    </article>
  );
}
export function RefCard({ item, children }: { item: string; children?: React.ReactNode }) {
  const r = resolve(item);
  if (!r) return null;
  return (
    <article>
      <Link href={r.href} className="group block">
        <div className="aspect-[4/3] overflow-hidden"><Photo id={r.photo} decorative sizes="(min-width:1024px) 24vw, 46vw" className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" /></div>
        <h3 className="mt-3 text-[1.45rem]">{r.title}</h3>
      </Link>
      <p className="text-[.94rem] text-mute-deep">{KIND_LABEL[r.kind]} in {r.kind === "dest" ? r.sub : r.dest.name}</p>
      {children}
    </article>
  );
}
export function CollectionCard({ c, tall }: { c: Collection; tall?: boolean }) {
  return (
    <Link href={`/collections/${c.id}/`} className={cx("on-dark group relative block overflow-hidden text-white", tall ? "aspect-[3/4]" : "aspect-[4/3]")}>
      <Photo id={c.photo} decorative sizes="(min-width:1024px) 26vw, (min-width:640px) 46vw, 92vw" className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" />
      <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(32_35_33/.86),rgb(32_35_33/.25)_55%,transparent)]" />
      <span className="absolute inset-x-0 bottom-0 p-6"><h3 className="text-[clamp(1.6rem,2.2vw,2.05rem)]">{c.title}</h3><span className="mt-2 block">{c.line}</span></span>
    </Link>
  );
}
export function ArticleCard({ a, lead }: { a: Article; lead?: boolean }) {
  return (
    <article className="group relative">
      <div className={cx("overflow-hidden", lead ? "aspect-[16/10]" : "aspect-[3/2]")}><Photo id={a.photo} decorative sizes={lead ? "(min-width:1024px) 60vw, 92vw" : "(min-width:1024px) 32vw, 92vw"} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.02]" /></div>
      <h3 className={cx("mt-5", lead ? "t-h2" : "t-h3")}><Link href={`/journal/${a.id}/`} className="after:absolute after:inset-0">{a.title}</Link></h3>
      <p className={cx("mt-2 max-w-[54ch]", lead && "lead")}>{a.standfirst}</p>
      <p className="mt-3 text-[.94rem] text-mute-deep">{a.kind}, {readingTime(a)} minute read, {fmtDay(a.date, { day: "numeric", month: "long", year: "numeric" })}</p>
    </article>
  );
}
