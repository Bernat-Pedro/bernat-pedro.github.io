"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { destinations, MONTHS, STYLES } from "@/data/destinations";
import { has } from "@/lib/util";
import { Photo } from "./Photo";

export function HomeHero() {
  const router = useRouter();
  const [q, setQ] = useState(""), [month, setMonth] = useState(""), [style, setStyle] = useState(""), [open, setOpen] = useState(false), [cur, setCur] = useState(-1);
  const hits = useMemo(() => (q.trim() ? destinations.filter((d) => has(`${d.name} ${d.region} ${d.country} ${d.continent}`, q)).slice(0, 6) : []), [q]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (open && cur >= 0 && hits[cur]) return router.push(`/explore/${hits[cur].id}/`);
    const p = new URLSearchParams(Object.entries({ q: q.trim(), month, style }).filter(([, v]) => v));
    router.push(`/explore/${p.size ? `?${p}` : ""}`);
  };
  const cell = "relative flex flex-col px-5 py-3 md:py-3.5";
  return (
    <section className="on-dark relative isolate flex min-h-[calc(100svh-7rem)] flex-col justify-end overflow-hidden text-white md:min-h-[min(calc(100svh-7rem),60rem)]">
      <Photo id="lofoten" sizes="100vw" max={3840} priority className="absolute inset-0 -z-20 h-full w-full" position="40% 60%" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(32_35_33/.82),rgb(32_35_33/.5)_45%,rgb(32_35_33/.12)_80%,rgb(32_35_33/.25))]" />
      <div className="wrap pb-10 pt-40 md:pb-14">
        <h1 className="h-display max-w-[11ch]">The world, beautifully discovered.</h1>
        <p className="lead mt-6 max-w-[34ch] md:text-[1.35rem]">Find extraordinary places. Plan unforgettable journeys.</p>
        <form onSubmit={submit} className="mt-9 grid bg-white text-ink md:grid-cols-[1.7fr_1fr_1.1fr_auto] md:divide-x md:divide-line">
          <div className={cell} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
            <label htmlFor="hero-q" className="text-[.9rem] text-mute-deep">Destination</label>
            <input id="hero-q" role="combobox" aria-expanded={open && hits.length > 0} aria-controls="hero-list" aria-autocomplete="list" aria-activedescendant={cur >= 0 ? `hero-${cur}` : undefined} autoComplete="off" placeholder="City, country or region" className="bg-transparent text-[1.08rem] outline-none placeholder:text-mute-deep"
              value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); setCur(-1); }}
              onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setCur((c) => Math.min(c + 1, hits.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setCur((c) => Math.max(c - 1, -1)); } if (e.key === "Escape") setOpen(false); }} />
            {open && hits.length > 0 && <ul id="hero-list" role="listbox" aria-label="Destinations" className="absolute inset-x-0 bottom-full z-20 border border-line bg-white shadow-[0_-8px_30px_rgb(32_35_33/.18)]">
              {hits.map((d, i) => <li key={d.id} id={`hero-${i}`} role="option" aria-selected={i === cur} tabIndex={-1} onMouseDown={(e) => { e.preventDefault(); router.push(`/explore/${d.id}/`); }} className={`flex cursor-pointer items-center gap-3 px-4 py-2 ${i === cur ? "bg-sand" : "hover:bg-ivory"}`}><Photo id={d.photo} max={330} sizes="52px" decorative className="h-10 w-[52px]" /><span>{d.name}<span className="block text-sm text-mute-deep">{d.country}</span></span></li>)}
            </ul>}
          </div>
          <label className={`${cell} border-t border-line md:border-t-0`}><span className="text-[.9rem] text-mute-deep">When</span><select className="-ml-1 bg-transparent text-[1.08rem] outline-none" value={month} onChange={(e) => setMonth(e.target.value)}><option value="">Any month</option>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></label>
          <label className={`${cell} border-t border-line md:border-t-0`}><span className="text-[.9rem] text-mute-deep">Travel style</span><select className="-ml-1 bg-transparent text-[1.08rem] outline-none" value={style} onChange={(e) => setStyle(e.target.value)}><option value="">Any style</option>{Object.entries(STYLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <button className="btn btn-solid m-2 border-0 px-8"><Search size={18} aria-hidden />Search</button>
        </form>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/explore/" className="btn btn-light">Explore destinations</Link>
          <Link href="/planner/?new=1" className="btn btn-ghost">Plan a journey</Link>
          <p className="ml-auto text-[.92rem]"><Link className="hover:underline" href="/explore/lofoten/">Reine, Lofoten Islands</Link></p>
        </div>
      </div>
    </section>
  );
}
