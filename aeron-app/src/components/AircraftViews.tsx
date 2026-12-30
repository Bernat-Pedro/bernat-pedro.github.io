"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { aircraft, aircraftById, CATEGORY, engineText } from "@/lib/catalog";
import type { Aircraft } from "@/lib/types";
import { dateText } from "@/lib/units";
import { cx, fold, plural } from "@/lib/util";
import { Lineup, PlanView } from "./PlanView";
import { CompareBar, None, Photo, Select, Val, useUnits } from "./ui";

const uniq = (f: (a: Aircraft) => string) => [...new Set(aircraft.map(f))].sort();
const SORTS: Record<string, [string, (a: Aircraft, b: Aircraft) => number]> = {
  maker: ["Manufacturer", (a, b) => a.maker.localeCompare(b.maker) || a.name.localeCompare(b.name, "en", { numeric: true })], model: ["Model", (a, b) => a.name.localeCompare(b.name, "en", { numeric: true })],
  range: ["Longest range", (a, b) => (b.range ?? -1) - (a.range ?? -1)], cap: ["Most seats", (a, b) => (b.maxSeats ?? -1) - (a.maxSeats ?? -1)], size: ["Longest", (a, b) => (b.length ?? -1) - (a.length ?? -1)], first: ["First flight", (a, b) => (a.firstFlight ?? "9").localeCompare(b.firstFlight ?? "9")],
};
export function AircraftExplorer() {
  const { system } = useUnits(), mi = system === "imperial";
  const [q, setQ] = useState(""), [cat, setCat] = useState("all"), [maker, setMaker] = useState("all"), [eng, setEng] = useState("all"), [era, setEra] = useState("all"), [range, setRange] = useState("0"), [seats, setSeats] = useState("0"), [sort, setSort] = useState("maker"), [pick, setPick] = useState<string[]>([]);
  const list = useMemo(() => { const k = fold(q.trim()); return aircraft.filter((a) => (!k || k.split(/\s+/).every((w) => fold([a.maker, a.name, a.icao.join(" "), a.wiki].join(" ")).includes(w))) && (cat === "all" || a.category === cat) && (maker === "all" || a.maker === maker) && (eng === "all" || a.engineType === eng) && (era === "all" || a.era === era) && (a.range ?? 0) >= +range && (a.maxSeats ?? 0) >= +seats).sort(SORTS[sort][1]); }, [q, cat, maker, eng, era, range, seats, sort]);
  const any = (t: string, l: string[]): [string, string][] => [["all", t], ...l.map((x): [string, string] => [x, CATEGORY[x as Aircraft["category"]] ?? x])];
  return (
    <>
      <div className="wrap grid grid-cols-2 gap-3 pb-6 md:grid-cols-4 xl:grid-cols-8">
        <label className="col-span-2 md:col-span-4 xl:col-span-2"><span className="label">Search</span><input className="field" type="search" placeholder="Name or type code" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Select label="Category" value={cat} onChange={setCat} options={any("All", uniq((a) => a.category))} /><Select label="Manufacturer" value={maker} onChange={setMaker} options={any("All", uniq((a) => a.maker))} /><Select label="Propulsion" value={eng} onChange={setEng} options={any("All", uniq((a) => a.engineType))} />
        <Select label="First flown" value={era} onChange={setEra} options={any("Any decade", uniq((a) => a.era))} />
        <Select label="Range" value={range} onChange={setRange} options={[["0", "Any"], ...[2000, 5000, 10000, 14000].map((k): [string, string] => [String(k), `Over ${mi ? `${Math.round(k / 1.609344).toLocaleString("en-GB")} mi` : `${k.toLocaleString("en-GB")} km`}`])]} />
        <Select label="Seats" value={seats} onChange={setSeats} options={[["0", "Any"], ["50", "50 or more"], ["150", "150 or more"], ["300", "300 or more"], ["500", "500 or more"]]} />
      </div>
      <div className="wrap flex flex-wrap items-end justify-between gap-4 pb-4"><p role="status" className="text-mute">{plural(list.length, "aircraft", "aircraft")}</p><Select className="w-48" label="Sort by" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([k, [t]]): [string, string] => [k, t])} /></div>
      <ul className="wrap grid gap-x-6 gap-y-12 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => { const on = pick.includes(a.id); return (
          <li key={a.id} className="group flex flex-col">
            <Link href={`/aircraft/${a.id}/`} className="block"><div className="aspect-[3/2] overflow-hidden bg-navy">{a.photo ? <Photo photo={a.photo} alt="" credit={false} sizes="(min-width:1024px) 30vw, (min-width:640px) 46vw, 92vw" className="aspect-[3/2] w-full" /> : <div className="grid h-full place-items-center p-8"><PlanView a={a} className="h-full max-h-44 w-full text-ice" /></div>}</div>
              <h2 className="mt-4 text-xl group-hover:text-blue">{a.maker} {a.name}</h2></Link>
            <p className="mt-0.5 text-sm text-mute">{CATEGORY[a.category]}</p>
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">{([["Length", <Val key="l" q="length" v={a.length} />], ["Range", <Val key="r" q="distance" v={a.range} />], ["Seats, max", a.maxSeats ?? <None key="s">No figure</None>]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k}><dt className="text-mute">{k}</dt><dd className="mt-0.5 text-base">{v}</dd></div>)}</dl>
            <label className="mt-3 inline-flex items-center gap-2 self-start text-sm text-mute"><input type="checkbox" className="size-4 accent-blue" checked={on} disabled={!on && pick.length > 3} onChange={() => setPick(on ? pick.filter((x) => x !== a.id) : [...pick, a.id])} />Compare<span className="sr-only"> {a.name}</span></label>
          </li>); })}
        {!list.length && <li className="col-span-full py-10 text-mute">No aircraft matches. Figures that a source does not give count as zero in the range and seat filters.</li>}
      </ul>
      <CompareBar picked={pick.map((id) => ({ id, label: aircraftById(id)!.name }))} max={4} base="/aircraft/compare/" param="a" onClear={() => setPick([])} />
    </>
  );
}
export type SpecRow = { label: string; key?: string; num?: (a: Aircraft) => number | null; node: (a: Aircraft) => React.ReactNode };
const V = (q: Parameters<typeof Val>[0]["q"], k: "length" | "span" | "height" | "mtow" | "range") => ({ key: k, num: (a: Aircraft) => a[k], node: (a: Aircraft) => <Val q={q} v={a[k]} /> });
export const SPECS: { title: string; rows: SpecRow[] }[] = [
  { title: "Dimensions", rows: [{ label: "Length", ...V("length", "length") }, { label: "Wingspan or rotor diameter", ...V("length", "span") }, { label: "Height", ...V("length", "height") }] },
  { title: "Weight and capacity", rows: [{ label: "Maximum take-off weight", ...V("mass", "mtow") }, { label: "Typical seats", key: "seats", num: (a) => a.seats, node: (a) => a.seats ?? <None /> }, { label: "Maximum seats", key: "maxSeats", num: (a) => a.maxSeats, node: (a) => a.maxSeats ?? <None /> }] },
  { title: "Performance", rows: [{ label: "Range", key: "range", num: (a) => a.range, node: (a) => <><Val q="distance" v={a.range} />{a.rangeNote && <span className="block text-sm text-mute">{a.rangeNote}</span>}</> }, { label: "Typical cruise", key: "cruiseMach", num: (a) => a.cruiseMach, node: (a) => (a.cruiseMach ? `Mach ${a.cruiseMach.toFixed(2)}` : <None />) }, { label: "Maximum operating speed", key: "maxMach", num: (a) => a.maxMach, node: (a) => (a.maxMach ? `Mach ${a.maxMach}` : <None />) }, { label: "Service ceiling", key: "ceiling", num: (a) => a.ceiling, node: (a) => <Val q="altitude" v={a.ceiling == null ? null : a.ceiling / 0.3048} /> }] },
  { title: "Engines and history", rows: [{ label: "Engines", key: "engine", node: (a) => engineText(a) ?? <None /> }, { label: "Propulsion", node: (a) => a.engineType }, { label: "First flight", key: "firstFlight", node: (a) => dateText(a.firstFlight) ?? <None /> }] },
];
const SRC = { wikipedia: "Wikipedia", openap: "OpenAP", airbus: "Airbus" } as const;
export const srcUrl = (a: Aircraft, s: keyof typeof SRC) => (s === "openap" ? "https://github.com/junzis/openap" : s === "airbus" ? "https://www.airbus.com/sites/default/files/2021-11/EN-Airbus-A220-Facts-and-Figures-Nov2021.pdf" : `https://en.wikipedia.org/wiki/${encodeURIComponent(a.wiki.replace(/ /g, "_"))}`);
export function SpecTables({ a }: { a: Aircraft }) {
  return <div className="space-y-10">{SPECS.map((g) => <section key={g.title}><h3 className="t-3">{g.title}</h3><table className="tbl mt-3"><thead className="sr-only"><tr><th>Specification</th><th>Value</th><th>Source</th></tr></thead><tbody>{g.rows.map((r) => { const s = r.key ? a.src[r.key] : undefined; return <tr key={r.label}><th scope="row" className="w-[42%] text-mute">{r.label}</th><td>{r.node(a)}</td><td className="w-28 text-right text-sm">{s && <a className="link text-mute" href={srcUrl(a, s)}>{SRC[s]}</a>}</td></tr>; })}</tbody></table></section>)}</div>;
}
export function Scale({ a }: { a: Aircraft }) {
  if (!a.length || !a.span) return null;
  const ref = aircraftById(a.length > 25 ? (a.id === "a320" ? "a380-800" : "a320") : a.id === "cessna-172s" ? "citation-ii" : "cessna-172s")!;
  return <figure><Lineup list={[a, ref]} /><figcaption className="mt-4 text-sm text-mute">{a.name} on the left, {ref.maker} {ref.name} on the right, at one scale. Simplified outlines computed from length and wingspan.</figcaption></figure>;
}
export function AircraftCompare() {
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => { const p = new URLSearchParams(location.search).get("a"); const l = (p ?? "a320neo,737-max-8").split(",").filter((x, i, s) => aircraftById(x) && s.indexOf(x) === i).slice(0, 4); setIds(l.length ? l : ["a320neo", "737-max-8"]); }, []);
  if (!ids) return null;
  const set = (l: string[]) => { setIds(l); history.replaceState(null, "", `?a=${l.join(",")}`); }, list = ids.map((i) => aircraftById(i)!), left = aircraft.filter((a) => !ids.includes(a.id));
  const opts = (own?: string): [string, string][] => aircraft.filter((a) => a.id === own || !ids.includes(a.id)).map((a): [string, string] => [a.id, `${a.maker} ${a.name}`]).sort((a, b) => a[1].localeCompare(b[1], "en", { numeric: true }));
  return (
    <div className="wrap pb-24">
      <Lineup list={list} />
      <p className="mt-4 text-sm text-mute">Drawn at one scale from length and wingspan. Wing and engine shapes are generic.</p>
      <div className="mt-10 overflow-x-auto"><table className="tbl table-fixed" style={{ minWidth: `${10 + Math.min(4, ids.length + 1) * 12}rem` }}><thead><tr><th scope="col" className="sticky left-0 z-10 w-44 bg-midnight">Aircraft</th>{list.map((a, i) => <th key={a.id} scope="col" className="!text-ice"><Select label={`Aircraft ${i + 1}`} value={a.id} onChange={(v) => set(ids.map((x, n) => (n === i ? v : x)))} options={opts(a.id)} /><span className="mt-2 flex gap-4"><Link className="link" href={`/aircraft/${a.id}/`}>Profile</Link>{ids.length > 1 && <button className="link" onClick={() => set(ids.filter((x) => x !== a.id))}>Remove</button>}</span></th>)}{ids.length < 4 && <th scope="col" className="!text-ice"><Select label="Add aircraft" value="" onChange={(v) => v && set([...ids, v])} options={[["", "Choose"], ...opts()]} /></th>}</tr></thead>
        {SPECS.map((g) => <tbody key={g.title}><tr><td colSpan={2 + ids.length} className="!pb-2 !pt-8"><h2 className="t-3">{g.title}</h2></td></tr>{g.rows.map((r) => { const ns = r.num ? list.map(r.num) : [], ok = ns.filter((x): x is number => x != null), max = ok.length > 1 && new Set(ok).size > 1 ? Math.max(...ok) : null; return <tr key={r.label}><th scope="row" className="sticky left-0 z-10 w-44 bg-midnight !text-mute">{r.label}</th>{list.map((a, i) => <td key={a.id} className={cx(max != null && ns[i] === max && "font-semibold text-white")}>{r.node(a)}</td>)}{ids.length < 4 && <td />}</tr>; })}</tbody>)}</table></div>
      <p className="mt-6 max-w-2xl text-sm text-mute">Bold marks the largest figure in a row. Larger is not better: it depends on the route, the load and the airport. {left.length} more aircraft can be added.</p>
    </div>
  );
}
