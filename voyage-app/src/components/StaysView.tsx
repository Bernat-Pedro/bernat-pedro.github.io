"use client";
import { useMemo, useState } from "react";
import { destById, destinations } from "@/data/destinations";
import { AMENITIES, PRICE_BANDS, STAY_TYPES, stays, type Amenity } from "@/data/stays";
import { cx, has } from "@/lib/util";
import { StayCard } from "./cards";
import { Empty, Note, PageHead } from "./ui";
import { OnQuery } from "./Query";
export function StaysView() {
  const [q, setQ] = useState(""), [type, setType] = useState(""), [band, setBand] = useState(""), [sort, setSort] = useState(""), [am, setAm] = useState<Amenity[]>([]);
  const list = useMemo(() => {
    const r = stays.filter((s) => { const d = destById[s.dest]; return (!q || has(`${s.name} ${s.place} ${d.name} ${d.region} ${d.country} ${d.continent}`, q)) && (!type || s.type === type) && (!band || s.band === +band) && am.every((a) => s.amenities.includes(a)); });
    return sort === "low" ? r.sort((a, b) => a.band - b.band) : sort === "high" ? r.sort((a, b) => b.band - a.band) : sort === "name" ? r.sort((a, b) => a.name.localeCompare(b.name)) : r;
  }, [q, type, band, sort, am]);
  const clear = () => { setQ(""); setType(""); setBand(""); setAm([]); };
  return (
    <>
      <OnQuery onQuery={(s) => { if (s.get("q")) setQ(s.get("q")!); }} />
      <PageHead title="Exceptional stays">One place to stay in each destination, chosen for its setting, its history or its people.</PageHead>
      <div className="wrap pb-24">
        <Note title="These are recommendations, not live offers">VOYAGE is not connected to a booking service. Price ranges are estimates, and we do not show guest ratings because we have no verified source for them. Each page links to a booking search with current rates and availability.</Note>
        <div className="mt-8 grid gap-4 border-t border-line pt-6 md:grid-cols-4">
          <label><span className="label">Destination or hotel</span><input type="search" list="stay-places" className="field" placeholder="Anywhere" value={q} onChange={(e) => setQ(e.target.value)} /><datalist id="stay-places">{destinations.map((d) => <option key={d.id} value={d.name} />)}</datalist></label>
          <label><span className="label">Type</span><select className="field" value={type} onChange={(e) => setType(e.target.value)}><option value="">Any type</option>{STAY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label><span className="label">Price a night (estimate)</span><select className="field" value={band} onChange={(e) => setBand(e.target.value)}><option value="">Any price</option>{Object.entries(PRICE_BANDS).filter(([k]) => stays.some((s) => s.band === +k)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label><span className="label">Sort by</span><select className="field" value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Our order</option><option value="low">Lowest price first</option><option value="high">Highest price first</option><option value="name">Name</option></select></label>
        </div>
        <fieldset className="mt-5"><legend className="label">Amenities</legend><div className="flex flex-wrap gap-2">{(Object.keys(AMENITIES) as Amenity[]).map((a) => { const on = am.includes(a); return <button key={a} type="button" aria-pressed={on} onClick={() => setAm(on ? am.filter((x) => x !== a) : [...am, a])} className={cx("min-h-11 border px-4 text-[.96rem]", on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}>{AMENITIES[a]}</button>; })}</div></fieldset>
        <p role="status" className="py-6">{list.length} {list.length === 1 ? "stay" : "stays"}</p>
        {list.length ? <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{list.map((s) => <StayCard key={s.id} s={s} level="h2" />)}</div> : <Empty title="No stay matches those filters" action={<button type="button" className="btn btn-solid" onClick={clear}>Clear filters</button>}>Try fewer amenities or a wider price range.</Empty>}
      </div>
    </>
  );
}
