"use client";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { aircraft, airlineByIcao, airlines, continent, country, countryList } from "@/lib/catalog";
import { getJson, useAirports, useLoad, useRoutes, useRunways } from "@/lib/data";
import { bearing, compass, distanceKm } from "@/lib/geo";
import { airportHref, score } from "@/lib/search";
import { CONTINENT, SIZE, surface, type Airport, type Runway } from "@/lib/types";
import { cx, fold, plural } from "@/lib/util";
import { plotted, RunwayPlan } from "./RunwayPlan";
import { CompareBar, Crumb, Failed, Loading, None, Select, Val, useUnits } from "./ui";

const SORTS: Record<string, [string, (a: Airport, b: Airport) => number]> = {
  links: ["Most connected (2014)", (a, b) => b.links - a.links], name: ["Name", (a, b) => a.name.localeCompare(b.name)], long: ["Longest runway", (a, b) => (b.longest ?? -1) - (a.longest ?? -1)], rw: ["Most runways", (a, b) => b.runways - a.runways], high: ["Highest", (a, b) => (b.elev ?? -9e9) - (a.elev ?? -9e9)], low: ["Lowest", (a, b) => (a.elev ?? 9e9) - (b.elev ?? 9e9)],
};
export function AirportExplorer() {
  const ap = useAirports(), { system } = useUnits(), mt = system === "metric";
  const [q, setQ] = useState(""), [cc, setCc] = useState("all"), [reg, setReg] = useState("all"), [size, setSize] = useState("0"), [n, setN] = useState("0"), [len, setLen] = useState("0"), [elev, setElev] = useState("all"), [sort, setSort] = useState("links"), [show, setShow] = useState(40), [pick, setPick] = useState<Airport[]>([]);
  const dq = useDeferredValue(q);
  const list = useMemo(() => {
    if (ap.state !== "ok") return [];
    const k = fold(dq.trim()), rows = ap.data.filter((a) => (cc === "all" || a.cc === cc) && (reg === "all" || continent(a.cc) === reg) && (size === "0" || a.size === +size) && a.runways >= +n && (a.longest ?? 0) >= +len && (elev === "all" || (a.elev != null && (elev === "sea" ? a.elev < 0 : a.elev >= +elev))));
    if (!k) return rows.sort(SORTS[sort][1]);
    const s = new Map(rows.map((a) => [a, k.length > 0 ? score(k, [a.iata, a.icao], [a.city ?? a.name, a.name, country(a.cc), a.region ?? ""]) : 1]));
    return rows.filter((a) => s.get(a)).sort((a, b) => (sort === "links" ? s.get(b)! - s.get(a)! : 0) || SORTS[sort][1](a, b));
  }, [ap, dq, cc, reg, size, n, len, elev, sort]);
  useEffect(() => setShow(40), [list]);
  const ft = (v: number) => (mt ? `${Math.round(v * 0.3048).toLocaleString("en-GB")} m` : `${v.toLocaleString("en-GB")} ft`);
  if (ap.state === "error") return <div className="wrap pb-20"><Failed what="The airport list" retry={ap.retry} /></div>;
  return (
    <>
      <div className="wrap grid grid-cols-2 gap-3 pb-6 md:grid-cols-4 xl:grid-cols-8">
        <label className="col-span-2 md:col-span-4 xl:col-span-2"><span className="label">Search</span><input className="field" type="search" placeholder="City, name or code" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Select label="Continent" value={reg} onChange={(v) => { setReg(v); setCc("all"); }} options={[["all", "All"], ...Object.entries(CONTINENT).filter(([k]) => k !== "AN")]} />
        <Select label="Country" value={cc} onChange={setCc} options={[["all", "All"], ...countryList.filter((c) => reg === "all" || continent(c.cc) === reg).map((c): [string, string] => [c.cc, c.name])]} />
        <Select label="Size" value={size} onChange={setSize} options={[["0", "All"], ["3", "Large"], ["2", "Medium"], ["1", "Small"]]} /><Select label="Runways" value={n} onChange={setN} options={[["0", "Any"], ["2", "2 or more"], ["3", "3 or more"], ["4", "4 or more"], ["6", "6 or more"]]} />
        <Select label="Longest runway" value={len} onChange={setLen} options={[["0", "Any"], ...[5000, 8000, 10000, 13000].map((v): [string, string] => [String(v), `Over ${ft(v)}`])]} /><Select label="Elevation" value={elev} onChange={setElev} options={[["all", "Any"], ["sea", "Below sea level"], ...[2000, 5000, 8000, 12000].map((v): [string, string] => [String(v), `Over ${ft(v)}`])]} />
      </div>
      <div className="wrap flex flex-wrap items-end justify-between gap-4 pb-2"><p role="status" className="text-mute">{ap.state === "ok" ? plural(list.length, "airport") : "Loading airports"}</p><Select className="w-56" label="Sort by" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([k, [t]]): [string, string] => [k, t])} /></div>
      <div className="wrap pb-16"><table className="tbl"><thead><tr><th scope="col">Airport</th><th scope="col">Codes</th><th scope="col" className="hidden md:table-cell">Runways</th><th scope="col" className="hidden sm:table-cell">Longest runway</th><th scope="col" className="hidden lg:table-cell">Elevation</th><th scope="col"><span className="sr-only">Compare</span></th></tr></thead><tbody>
        {list.slice(0, show).map((a) => { const on = pick.some((p) => p.iata === a.iata); return <tr key={a.iata}><th scope="row"><Link href={airportHref(a.iata)} className="hover:text-blue">{a.name}</Link><span className="block text-sm text-mute">{[a.city, country(a.cc)].filter(Boolean).join(", ")}</span></th><td className="code whitespace-nowrap">{a.iata}<span className="ml-3 hidden text-mute sm:inline">{a.icao}</span></td><td className="hidden md:table-cell">{a.runways || <None>No data</None>}</td><td className="hidden sm:table-cell"><Val q="runway" v={a.longest} /></td><td className="hidden lg:table-cell"><Val q="elevation" v={a.elev} /></td><td className="w-10 !pr-0"><label className="grid size-9 place-items-center"><input type="checkbox" className="size-4 accent-blue" aria-label={`Compare ${a.name}`} checked={on} disabled={!on && pick.length > 3} onChange={() => setPick(on ? pick.filter((p) => p.iata !== a.iata) : [...pick, a])} /></label></td></tr>; })}</tbody></table>
        {ap.state === "ok" && !list.length && <p className="py-10 text-mute">No airport matches. AERON lists airports with an IATA code that are large or have scheduled service.</p>}
        {list.length > show && <button className="btn mt-8" onClick={() => setShow((s) => s + 60)}>Show more</button>}</div>
      <CompareBar picked={pick.map((a) => ({ id: a.iata, label: a.iata }))} max={4} base="/airports/compare/" param="c" onClear={() => setPick([])} />
    </>
  );
}
type Wx = { current: { time: string; temperature_2m: number; wind_speed_10m: number; wind_direction_10m: number; wind_gusts_10m: number; cloud_cover: number; precipitation: number; pressure_msl: number; visibility?: number; weather_code: number } };
const sky = (c: number) => (c === 0 ? "Clear" : c <= 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorm");
function Weather({ a }: { a: Airport }) {
  const w = useLoad(`wx:${a.iata}`, () => getJson<Wx>(`https://api.open-meteo.com/v1/forecast?latitude=${a.lat}&longitude=${a.lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,precipitation,pressure_msl,visibility,weather_code&wind_speed_unit=kn&timezone=GMT`, 9000)), { system } = useUnits();
  if (w.state === "error") return <Failed what="The weather" retry={w.retry} />;
  if (w.state !== "ok") return <Loading what="weather" />;
  const c = w.data.current, t = (v: number) => (system === "metric" ? `${Math.round(v)} °C` : `${Math.round(v * 1.8 + 32)} °F`);
  return <><p className="text-3xl font-medium tracking-tight">{t(c.temperature_2m)}<span className="ml-3 text-lg font-normal tracking-normal text-mute">{sky(c.weather_code)}</span></p>
    <dl className="mt-4 grid grid-cols-2 gap-x-6">{([["Wind", <>From {String(Math.round(c.wind_direction_10m)).padStart(3, "0")}° at <Val q="speed" v={c.wind_speed_10m} /></>], ["Gusts", <Val key="g" q="speed" v={c.wind_gusts_10m} />], ["Cloud cover", `${c.cloud_cover}%`], ["Pressure", `${Math.round(c.pressure_msl)} hPa`], ["Precipitation", `${c.precipitation} mm`], ["Visibility", c.visibility != null ? <Val key="v" q="distance" v={c.visibility / 1000} /> : <None key="v" />]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="row py-2.5"><dt className="text-sm text-mute">{k}</dt><dd>{v}</dd></div>)}</dl>
    <p className="mt-3 text-sm text-mute">Model estimate from <a className="link" href="https://open-meteo.com">Open-Meteo</a> for {c.time.slice(11)} UTC. This is general weather, not a METAR or TAF. Do not use it for flying.</p></>;
}
function Clock({ tz }: { tz: string }) { const [t, set] = useState(""); useEffect(() => { const f = () => { try { set(new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date())); } catch { set(""); } }; f(); const i = setInterval(f, 15000); return () => clearInterval(i); }, [tz]); return <>{t || <None />}<span className="block text-sm text-mute">{tz.replace(/_/g, " ")}</span></>; }
export function RunwayTable({ rw }: { rw: Runway[] }) {
  return <div className="overflow-x-auto"><table className="tbl min-w-[34rem]"><thead><tr>{["Runway", "Length", "Width", "Surface", "True heading", "End elevations"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rw.map((r, i) => <tr key={i}><th scope="row" className="code">{[r[0], r[1]].filter(Boolean).join(" / ") || <None />}</th><td><Val q="runway" v={r[2]} /></td><td><Val q="runway" v={r[3]} /></td><td>{surface(r[4]) ?? <None />}</td><td>{r[5] != null ? `${Math.round(r[5])}°` : <None />}</td><td>{r[6] == null && r[7] == null ? <None /> : <><Val q="elevation" v={r[6]} /> / <Val q="elevation" v={r[7]} /></>}</td></tr>)}</tbody></table></div>;
}
function Network({ a, all }: { a: Airport; all: Airport[] }) {
  const r = useRoutes(), [q, setQ] = useState(""), [more, setMore] = useState(false), by = useMemo(() => new Map(all.map((x) => [x.iata, x])), [all]);
  if (r.state === "error") return <Failed what="The route list" retry={r.retry} />;
  if (r.state !== "ok") return <Loading what="routes" />;
  const from = r.data.from[a.iata] ?? {}, k = fold(q.trim());
  const count = new Map<number, number>(); for (const l of Object.values(from)) for (const x of l) count.set(x, (count.get(x) ?? 0) + 1);
  const rows = Object.entries(from).map(([d, l]) => ({ p: by.get(d)!, l, km: distanceKm(a, by.get(d)!) })).filter((x) => !k || fold([x.p.iata, x.p.name, x.p.city, country(x.p.cc), ...x.l.map((i) => r.data.airlines[i][1])].join(" ")).includes(k)).sort((x, y) => y.l.length - x.l.length || x.km - y.km);
  if (!Object.keys(from).length) return <p className="text-mute">The 2014 snapshot has no routes from this airport.</p>;
  const name = (i: number) => { const [c, n] = r.data.airlines[i], al = airlineByIcao(c); return al ? <Link className="hover:text-blue" href={`/airlines/${c.toLowerCase()}/`}>{al.name}</Link> : n; };
  return <><p className="max-w-2xl text-mute">{plural(Object.keys(from).length, "destination")} and {plural(count.size, "airline")} in June 2014, the last time this open dataset was updated. Routes have changed since. Do not read this as a timetable.</p>
    <p className="mt-4"><span className="text-mute">Most routes then: </span>{[...count].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([i, n], j) => <span key={i}>{j > 0 && ", "}{name(i)} ({n})</span>)}</p>
    <input className="field mt-6 max-w-sm" type="search" placeholder="Filter by city or airline" aria-label="Filter routes" value={q} onChange={(e) => { setQ(e.target.value); setMore(false); }} />
    <table className="tbl mt-4"><thead><tr><th scope="col">Destination</th><th scope="col">Distance</th><th scope="col" className="hidden sm:table-cell">Airlines in 2014</th></tr></thead><tbody>{rows.slice(0, more ? 400 : 12).map(({ p, l, km }) => <tr key={p.iata}><th scope="row"><Link className="hover:text-blue" href={airportHref(p.iata)}>{p.city ?? p.name}</Link> <span className="code ml-1 text-mute">{p.iata}</span></th><td><Val q="distance" v={km} /><span className="block text-sm text-mute">{compass(bearing(a, p))}</span></td><td className="hidden sm:table-cell">{l.map((i, j) => <span key={i}>{j > 0 && ", "}{name(i)}</span>)}</td></tr>)}</tbody></table>
    {!rows.length && <p className="py-6 text-mute">No route matches.</p>}{rows.length > 12 && !more && <button className="btn mt-6" onClick={() => setMore(true)}>Show all {rows.length}</button>}</>;
}
export function AirportProfile() {
  const ap = useAirports(), rws = useRunways(), [code, setCode] = useState<string | null>(null);
  useEffect(() => { const f = () => setCode((new URLSearchParams(location.search).get("code") ?? "").toUpperCase()); f(); const i = setInterval(f, 250); return () => clearInterval(i); }, []);
  const a = ap.state === "ok" ? ap.data.find((x) => x.iata === code || x.icao === code) : undefined;
  useEffect(() => { if (a) { document.title = `${a.name} (${a.iata}) | AERON`; } }, [a]);
  useEffect(() => { scrollTo(0, 0); }, [code]);
  if (ap.state === "error") return <div className="wrap py-16"><Failed what="Airport data" retry={ap.retry} /></div>;
  if (ap.state !== "ok" || code === null) return <div className="wrap min-h-[70vh] py-10"><Loading what="airport" /></div>;
  if (!a) return <div className="wrap min-h-[60vh] py-16"><h1 className="t-1">{code ? `No airport with the code ${code}` : "Choose an airport"}</h1><p className="lead mt-4">AERON lists airports with an IATA code that are large or have scheduled service.</p><Link className="btn btn-solid mt-8" href="/airports/">Browse airports</Link></div>;
  const rw = rws.state === "ok" ? (rws.data[a.iata] ?? []) : [], drawn = plotted(rw).length, base = airlines.filter((l) => l.hubs.includes(a.iata));
  return (
    <>
      <header className="wrap grid gap-10 pb-14 pt-10 lg:grid-cols-[1.1fr_1fr]">
        <div><Crumb href="/airports/">Airports</Crumb><h1 className="t-1 mt-5">{a.name}</h1><p className="lead mt-4">{[a.city, a.region !== a.city ? a.region : null, country(a.cc)].filter(Boolean).join(", ")}</p>
          <dl className="mt-9 grid grid-cols-2 gap-x-8 sm:grid-cols-3">{([["IATA code", <span key="i" className="code">{a.iata}</span>], ["ICAO code", a.icao ? <span key="c" className="code">{a.icao}</span> : <None key="c" />], ["Size", SIZE[a.size]], ["Elevation", <Val key="e" q="elevation" v={a.elev} />], ["Local time", a.tz ? <Clock key="t" tz={a.tz} /> : <None key="t" />], ["Coordinates", <span key="p" className="num">{Math.abs(a.lat).toFixed(3)}° {a.lat >= 0 ? "N" : "S"}<br />{Math.abs(a.lon).toFixed(3)}° {a.lon >= 0 ? "E" : "W"}</span>]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="row py-3"><dt className="text-sm text-mute">{k}</dt><dd className="mt-0.5 text-lg">{v}</dd></div>)}</dl>
          <div className="mt-7 flex flex-wrap gap-3"><Link className="btn btn-solid" href={`/tracker/?lat=${a.lat}&lon=${a.lon}`}>Show on the tracker</Link><Link className="btn" href={`/airports/compare/?c=${a.iata}`}>Compare</Link></div></div>
        <figure className="self-center">{drawn ? <><RunwayPlan rw={rw} label={`Runway layout of ${a.name}`} className="mx-auto block aspect-square w-full max-w-[34rem]" /><figcaption className="mt-2 text-center text-sm text-mute">Runway layout from surveyed end points. North is up.{drawn < rw.length && ` ${rw.length - drawn} of ${rw.length} runways have no coordinates and are not drawn.`}</figcaption></> : rws.state === "ok" && <p className="text-mute">No runway coordinates are available, so the layout cannot be drawn.</p>}</figure>
      </header>
      <section className="border-t border-line"><div className="wrap py-14"><h2 className="t-2 mb-5">Runways</h2>{rws.state === "error" ? <Failed what="Runway data" retry={rws.retry} /> : rw.length ? <RunwayTable rw={rw} /> : rws.state === "ok" ? <p className="text-mute">The source has no runway record for this airport.</p> : <Loading what="runways" />}</div></section>
      <section className="border-t border-line"><div className="wrap grid gap-14 py-14 lg:grid-cols-[1.6fr_1fr]"><div><h2 className="t-2 mb-4">Route network, 2014</h2><Network key={a.iata} a={a} all={ap.data} /></div>
        <div className="space-y-12"><div><h2 className="t-2 mb-4">Weather now</h2><Weather key={a.iata} a={a} /></div>{base.length > 0 && <div><h2 className="t-2 mb-3">Airlines with a hub here</h2><ul>{base.map((l) => <li key={l.icao} className="row py-2.5"><Link className="hover:text-blue" href={`/airlines/${l.icao.toLowerCase()}/`}>{l.name}</Link></li>)}</ul><p className="mt-2 text-sm text-mute">Hubs recorded in Wikidata. The list may be incomplete.</p></div>}
          <p className="text-sm text-mute">Airport and runway data: <a className="link" href={`https://ourairports.com/airports/${a.icao ?? a.iata}/`}>OurAirports</a>.{a.wiki && <> Background: <a className="link" href={`https://en.wikipedia.org/wiki/${a.wiki}`}>Wikipedia</a>.</>}</p></div></div></section>
    </>
  );
}
export function AirportCompare() {
  const ap = useAirports(), rws = useRunways(), [codes, setCodes] = useState<string[] | null>(null), [q, setQ] = useState("");
  useEffect(() => { const p = new URLSearchParams(location.search).get("c"); setCodes((p ?? "BCN,MAD").toUpperCase().split(",").filter((x, i, s) => /^[A-Z]{3}$/.test(x) && s.indexOf(x) === i).slice(0, 4)); }, []);
  const list = ap.state === "ok" && codes ? codes.map((c) => ap.data.find((a) => a.iata === c)).filter((a): a is Airport => !!a) : [];
  const set = (l: string[]) => { setCodes(l); history.replaceState(null, "", `?c=${l.join(",")}`); };
  const found = useMemo(() => { const k = fold(q.trim()); return ap.state === "ok" && k.length > 1 ? ap.data.map((a) => ({ a, s: score(k, [a.iata, a.icao], [a.city ?? a.name, a.name]) + Math.min(9, a.links / 25) })).filter((x) => x.s > 9 && !codes?.includes(x.a.iata)).sort((x, y) => y.s - x.s).slice(0, 6) : []; }, [q, ap, codes]);
  if (ap.state === "error") return <div className="wrap pb-20"><Failed what="Airport data" retry={ap.retry} /></div>;
  if (ap.state !== "ok" || !codes) return <div className="wrap min-h-[50vh]"><Loading what="airports" /></div>;
  const rows: [string, (a: Airport) => React.ReactNode][] = [["Country", (a) => country(a.cc)], ["Runways", (a) => a.runways || <None />], ["Longest runway", (a) => <Val q="runway" v={a.longest} />], ["Elevation", (a) => <Val q="elevation" v={a.elev} />], ["Size", (a) => SIZE[a.size]], ["Destinations, June 2014", (a) => a.links || <None />], ["Passenger traffic", () => <None>No open source yet</None>]];
  const biggest = rws.state === "ok" ? Math.max(...list.map((a) => { const p = plotted(rws.data[a.iata] ?? []); if (!p.length) return 0; const la = p.flatMap((r) => [r[8]!, r[10]!]), lo = p.flatMap((r) => [r[9]!, r[11]!]); return Math.max((Math.max(...la) - Math.min(...la)) * 110574, (Math.max(...lo) - Math.min(...lo)) * 111320 * Math.cos((la[0] * Math.PI) / 180)); }), 900) * 1.3 : undefined;
  return (
    <div className="wrap pb-24">
      {list.length < 4 && <div className="relative mb-8 max-w-md"><input className="field" type="search" placeholder="Add an airport by city or code" aria-label="Add an airport" value={q} onChange={(e) => setQ(e.target.value)} />{found.length > 0 && <ul className="panel absolute inset-x-0 top-full z-20 mt-1 py-1">{found.map(({ a }) => <li key={a.iata}><button className="flex w-full justify-between gap-4 px-4 py-2.5 text-left hover:bg-surface" onClick={() => { set([...list.map((x) => x.iata), a.iata]); setQ(""); }}><span className="truncate">{a.name}</span><span className="code text-mute">{a.iata}</span></button></li>)}</ul>}</div>}
      <div className="overflow-x-auto"><table className="tbl table-fixed" style={{ minWidth: `${11 + list.length * 12}rem` }}><thead><tr><th scope="col" className="w-36" />{list.map((a) => <th key={a.iata} scope="col" className="!text-ice"><RunwayPlan rw={rws.state === "ok" ? (rws.data[a.iata] ?? []) : []} size={biggest} labels={false} label={`Runway layout of ${a.name}`} className="mb-5 block aspect-square w-full max-w-72" /><Link className="block text-lg font-medium leading-snug hover:text-blue" href={airportHref(a.iata)}>{a.name}</Link><span className="code text-mute">{a.iata}</span>{list.length > 1 && <button className="link ml-4" onClick={() => set(list.filter((x) => x !== a).map((x) => x.iata))}>Remove</button>}</th>)}</tr></thead><tbody>{rows.map(([t, f]) => <tr key={t}><th scope="row" className="!text-base !text-mute">{t}</th>{list.map((a) => <td key={a.iata}>{f(a)}</td>)}</tr>)}</tbody></table></div>
      {list.length === 2 && <p className="mt-6">{list[0].iata} and {list[1].iata} are <Val q="distance" v={distanceKm(list[0], list[1])} /> apart.</p>}
      <p className={cx("mt-6 max-w-2xl text-sm text-mute")}>Runway layouts share one scale, with north up. The largest aircraft in AERON, the A380, is {aircraft.find((x) => x.id === "a380-800")!.span} m across.</p>
    </div>
  );
}
