"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Map as MapIcon, SlidersHorizontal } from "lucide-react";
import { BUDGETS, CLIMATES, destinations, MONTHS, STYLES, type Climate, type Style } from "@/data/destinations";
import { bandOf, cx, has } from "@/lib/util";
import { DestCard } from "./cards";
import { Empty, PageHead } from "./ui";
import { OnQuery, writeQuery } from "./Query";

const NONE = { q: "", continent: "", country: "", style: "", month: "", climate: "", budget: "", sort: "" };
type F = typeof NONE;
const uniq = (a: string[]) => [...new Set(a)].sort();
export function ExploreView() {
  const [f, setF] = useState<F>(NONE), [more, setMore] = useState(false);
  const put = (p: Partial<F>) => setF((x) => { const n = { ...x, ...p }; if (p.continent !== undefined && n.country && !destinations.some((d) => d.country === n.country && (!n.continent || d.continent === n.continent))) n.country = ""; writeQuery(n); return n; });
  const list = useMemo(() => {
    const r = destinations.filter((d) =>
      (!f.q || has(`${d.name} ${d.region} ${d.country} ${d.continent} ${d.styles.map((s) => STYLES[s]).join(" ")} ${d.line} ${d.sights.map((s) => s[0]).join(" ")}`, f.q)) &&
      (!f.continent || d.continent === f.continent) && (!f.country || d.country === f.country) && (!f.style || d.styles.includes(f.style as Style)) &&
      (!f.month || d.months.includes(+f.month)) && (!f.climate || d.climate === f.climate) && (!f.budget || bandOf(d) === +f.budget));
    const by: Record<string, (a: (typeof r)[0], b: (typeof r)[0]) => number> = { name: (a, b) => a.name.localeCompare(b.name), low: (a, b) => a.perDay - b.perDay, high: (a, b) => b.perDay - a.perDay, short: (a, b) => a.days[0] - b.days[0] || a.days[1] - b.days[1] };
    return by[f.sort] ? r.sort(by[f.sort]) : r;
  }, [f]);
  const active = (Object.keys(NONE) as (keyof F)[]).filter((k) => k !== "sort" && f[k]);
  const text = (k: keyof F) => k === "style" ? STYLES[f.style as Style] : k === "month" ? MONTHS[+f.month - 1] : k === "climate" ? CLIMATES[f.climate as Climate] : k === "budget" ? BUDGETS[+f.budget as 1] : k === "q" ? `“${f.q}”` : f[k];
  const Sel = ({ k, label, opts }: { k: keyof F; label: string; opts: [string, string][] }) => <label><span className="label">{label}</span><select className="field" value={f[k]} onChange={(e) => put({ [k]: e.target.value })}><option value="">Any</option>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  return (
    <>
      <OnQuery onQuery={(q) => { const n = { ...NONE }; for (const k of Object.keys(NONE) as (keyof F)[]) n[k] = q.get(k) ?? ""; if (n.month && !MONTHS[+n.month - 1]) n.month = ""; if (n.budget && !BUDGETS[+n.budget as 1]) n.budget = ""; if (n.style && !(n.style in STYLES)) n.style = ""; if (n.climate && !(n.climate in CLIMATES)) n.climate = ""; setF(n); }} />
      <PageHead title="Explore destinations" aside={<><Link href="/map/" className="btn btn-line"><MapIcon size={18} aria-hidden />World map</Link><Link href="/collections/" className="btn btn-line">Collections</Link></>}>Twenty-four places we would send a friend to, with an honest view of when to go and what it costs.</PageHead>
      <div className="wrap">
        <div className="border-y border-line py-5">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <label><span className="label">Search</span><input type="search" className="field" placeholder="City, country, region or sight" value={f.q} onChange={(e) => put({ q: e.target.value })} /></label>
            {Sel({ k: "month", label: "Season", opts: MONTHS.map((m, i) => [String(i + 1), m]) })}
            {Sel({ k: "style", label: "Travel style", opts: Object.entries(STYLES) })}
            <div className="flex items-end"><button type="button" className="btn btn-line w-full" aria-expanded={more} onClick={() => setMore(!more)}><SlidersHorizontal size={17} aria-hidden />{more ? "Fewer filters" : "More filters"}</button></div>
          </div>
          {more && <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {Sel({ k: "continent", label: "Continent", opts: uniq(destinations.map((d) => d.continent)).map((c) => [c, c]) })}
            {Sel({ k: "country", label: "Country", opts: uniq(destinations.filter((d) => !f.continent || d.continent === f.continent).map((d) => d.country)).map((c) => [c, c]) })}
            {Sel({ k: "climate", label: "Climate", opts: Object.entries(CLIMATES) })}
            {Sel({ k: "budget", label: "Daily budget (estimate)", opts: Object.entries(BUDGETS) })}
          </div>}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
          <p role="status">{list.length} {list.length === 1 ? "destination" : "destinations"}</p>
          {active.map((k) => <button key={k} type="button" className="border border-line bg-white px-3 py-1.5 text-[.94rem] hover:border-ink" onClick={() => put({ [k]: "" })} aria-label={`Remove filter ${text(k)}`}>{text(k)} <span aria-hidden>×</span></button>)}
          {active.length > 1 && <button type="button" className="link" onClick={() => put({ ...NONE, sort: f.sort })}>Clear all</button>}
          <label className="ml-auto flex items-center gap-2"><span className="text-mute-deep">Sort by</span><select className="border-b border-line bg-transparent py-1.5" value={f.sort} onChange={(e) => put({ sort: e.target.value })}><option value="">Our order</option><option value="name">Name</option><option value="low">Lowest daily budget</option><option value="high">Highest daily budget</option><option value="short">Shortest stay</option></select></label>
        </div>
        <div className="pb-24 pt-4">{list.length ? <div className={cx("grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3")}>{list.map((d) => <DestCard key={d.id} d={d} level="h2" />)}</div>
          : <Empty title="Nowhere fits all of that" action={<button type="button" className="btn btn-solid" onClick={() => put(NONE)}>Clear filters</button>}>Remove a filter, or try a neighbouring month.</Empty>}</div>
      </div>
    </>
  );
}
