"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { airlines, continent, country } from "@/lib/catalog";
import { useAirports } from "@/lib/data";
import { airportHref } from "@/lib/search";
import { CONTINENT, type Airline } from "@/lib/types";
import { fold, plural } from "@/lib/util";
import { None, Select } from "./ui";
const SORTS: Record<string, [string, (a: Airline, b: Airline) => number]> = { name: ["Name", (a, b) => a.name.localeCompare(b.name)], old: ["Oldest", (a, b) => (a.founded ?? 9999) - (b.founded ?? 9999)], routes: ["Most routes (2014)", (a, b) => b.routes2014 - a.routes2014] };
export function AirlineExplorer() {
  const [q, setQ] = useState(""), [reg, setReg] = useState("all"), [cc, setCc] = useState("all"), [al, setAl] = useState("all"), [sort, setSort] = useState("name");
  const list = useMemo(() => { const k = fold(q.trim()); return airlines.filter((a) => (!k || fold([a.name, a.iata, a.icao, country(a.country), a.hq, ...a.hubs].filter(Boolean).join(" ")).includes(k)) && (reg === "all" || continent(a.country) === reg) && (cc === "all" || a.country === cc) && (al === "all" || (al === "none" ? !a.alliance : a.alliance === al))).sort(SORTS[sort][1]); }, [q, reg, cc, al, sort]);
  const ccs = [...new Set(airlines.filter((a) => reg === "all" || continent(a.country) === reg).map((a) => a.country))].map((c): [string, string] => [c, country(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  return <div className="wrap pb-20"><div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6"><label className="col-span-2"><span className="label">Search</span><input className="field" type="search" placeholder="Name, code, country or hub" value={q} onChange={(e) => setQ(e.target.value)} /></label><Select label="Continent" value={reg} onChange={(v) => { setReg(v); setCc("all"); }} options={[["all", "All"], ...Object.entries(CONTINENT).filter(([k]) => k !== "AN")]} /><Select label="Country" value={cc} onChange={setCc} options={[["all", "All"], ...ccs]} /><Select label="Alliance" value={al} onChange={setAl} options={[["all", "All"], "Oneworld", "SkyTeam", "Star Alliance", ["none", "None recorded"]]} /><Select label="Sort by" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([k, [t]]): [string, string] => [k, t])} /></div>
    <p role="status" className="mb-3 mt-8 text-mute">{plural(list.length, "airline")}</p>
    <table className="tbl"><thead><tr><th scope="col">Airline</th><th scope="col">Codes</th><th scope="col" className="hidden sm:table-cell">Founded</th><th scope="col" className="hidden md:table-cell">Alliance</th><th scope="col" className="hidden lg:table-cell">Hubs</th></tr></thead><tbody>{list.map((a) => <tr key={a.icao}><th scope="row"><Link className="hover:text-blue" href={`/airlines/${a.icao.toLowerCase()}/`}>{a.name}</Link><span className="block text-sm text-mute">{country(a.country)}</span></th><td className="code whitespace-nowrap">{a.iata} <span className="text-mute">{a.icao}</span></td><td className="hidden sm:table-cell">{a.founded ?? <None />}</td><td className="hidden md:table-cell">{a.alliance ?? <None>None recorded</None>}</td><td className="code hidden lg:table-cell">{a.hubs.slice(0, 5).join(" ") || <None>None recorded</None>}</td></tr>)}</tbody></table>{!list.length && <p className="py-10 text-mute">No airline matches.</p>}</div>;
}
export function Codes({ codes }: { codes: string[] }) {
  const ap = useAirports(), by = new Map(ap.state === "ok" ? ap.data.map((a) => [a.iata, a]) : []);
  return <ul>{codes.map((c) => <li key={c} className="row"><Link href={airportHref(c)} className="flex gap-4 py-2.5 hover:text-blue"><span className="code w-10 text-mute">{c}</span><span className="min-w-0 truncate">{by.get(c)?.name ?? ""}</span></Link></li>)}</ul>;
}
