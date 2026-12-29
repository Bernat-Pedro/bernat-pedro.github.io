"use client";
import { useMemo, useState } from "react";
import { destById, destinations } from "@/data/destinations";
import { CATEGORIES, experiences, type Category } from "@/data/experiences";
import { cx, has } from "@/lib/util";
import { ExpCard } from "./cards";
import { Empty, PageHead } from "./ui";
import { OnQuery } from "./Query";
export function ExperiencesView() {
  const [cat, setCat] = useState<Category | "">(""), [dest, setDest] = useState(""), [q, setQ] = useState(""), [free, setFree] = useState(false);
  const list = useMemo(() => experiences.filter((e) => (!cat || e.cats.includes(cat)) && (!dest || e.dest === dest) && (!free || e.cost === 0) && (!q || has(`${e.title} ${e.place} ${e.text} ${destById[e.dest].name} ${destById[e.dest].country}`, q))), [cat, dest, q, free]);
  const clear = () => { setCat(""); setDest(""); setQ(""); setFree(false); };
  return (
    <>
      <OnQuery onQuery={(s) => { const c = s.get("category"); if (c && c in CATEGORIES) setCat(c as Category); const at = s.get("at"); if (at) { clear(); setTimeout(() => document.getElementById(at)?.scrollIntoView({ block: "start" }), 80); } }} />
      <PageHead title="Experiences worth travelling for">Walks, meals, museums and mornings. Prices are estimates per person, and nothing here is for sale.</PageHead>
      <div className="wrap pb-24">
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2 border-t border-line pt-6">{([["", "Everything"], ...Object.entries(CATEGORIES)] as [Category | "", string][]).map(([k, t]) => <button key={k} type="button" aria-pressed={cat === k} onClick={() => setCat(k)} className={cx("min-h-11 border px-4 text-[.96rem]", cat === k ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}>{t}</button>)}</div>
        <div className="mt-5 grid items-end gap-4 md:grid-cols-[2fr_1fr_auto]">
          <label><span className="label">Search</span><input type="search" className="field" placeholder="Tea, glacier, flamenco" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <label><span className="label">Destination</span><select className="field" value={dest} onChange={(e) => setDest(e.target.value)}><option value="">Anywhere</option>{[...destinations].sort((a, b) => a.name.localeCompare(b.name)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
          <label className="flex min-h-12 items-center gap-2.5"><input type="checkbox" className="size-5 accent-ocean-deep" checked={free} onChange={(e) => setFree(e.target.checked)} />Free only</label>
        </div>
        <h2 className="sr-only">All experiences</h2><p role="status" className="py-6">{list.length} {list.length === 1 ? "experience" : "experiences"}</p>
        {list.length ? <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">{list.map((e) => <ExpCard key={e.id} e={e} />)}</div> : <Empty title="Nothing here yet" action={<button type="button" className="btn btn-solid" onClick={clear}>Clear filters</button>}>No experience matches all of those choices.</Empty>}
      </div>
    </>
  );
}
