"use client";
import { useMemo, useState } from "react";
import { ArrowLeftRight, ExternalLink } from "lucide-react";
import { airportByCode, airports, type Airport } from "@/data/airports";
import { destinations } from "@/data/destinations";
import { addDays, arc, distanceKm, fmtDay, fold, toDay, validDay } from "@/lib/util";
import { Field, Note, PageHead } from "./ui";
import { LazyMap } from "./LazyMap";
import { OnQuery } from "./Query";
import type { Point } from "./MapView";

const CABINS = { economy: "Economy", premium: "Premium economy", business: "Business", first: "First" } as const;
type Cabin = keyof typeof CABINS;
const name = (a: Airport) => `${a.city} (${a.code})`;
const find = (s: string) => { const c = s.match(/\(([A-Z]{3})\)\s*$/)?.[1] ?? s.trim().toUpperCase(); if (airportByCode[c]) return airportByCode[c]; const m = s.trim().length > 2 ? airports.filter((a) => fold(a.city).startsWith(fold(s.trim()))) : []; return m.length === 1 ? m[0] : undefined; };
type Trip = { from: Airport; to: Airport; out: string; back: string; pax: number; cabin: Cabin };
function links(t: Trip): [string, string][] {
  const { from: { code: a }, to: { code: b }, out, back, pax, cabin } = t, yy = (d: string) => d.slice(2).replace(/-/g, "");
  const g = `Flights from ${a} to ${b} on ${out}${back ? ` through ${back}` : " one way"}${pax > 1 ? ` for ${pax} adults` : ""}${cabin !== "economy" ? ` ${CABINS[cabin].toLowerCase()} class` : ""}`;
  return [
    ["Google Flights", `https://www.google.com/travel/flights?q=${encodeURIComponent(g)}`],
    ["Skyscanner", `https://www.skyscanner.net/transport/flights/${a.toLowerCase()}/${b.toLowerCase()}/${yy(out)}/${back ? `${yy(back)}/` : ""}?adultsv2=${pax}&cabinclass=${cabin === "premium" ? "premiumeconomy" : cabin}`],
    ["KAYAK", `https://www.kayak.com/flights/${a}-${b}/${out}${back ? `/${back}` : ""}${cabin === "economy" ? "" : `/${cabin}`}/${pax}adults`],
  ];
}
export function FlightsView() {
  const [from, setFrom] = useState(""), [to, setTo] = useState(""), [round, setRound] = useState(true), [out, setOut] = useState(""), [back, setBack] = useState(""), [pax, setPax] = useState(1), [cabin, setCabin] = useState<Cabin>("economy");
  const [err, setErr] = useState<Record<string, string>>({}), [res, setRes] = useState<Trip | null>(null);
  const today = toDay(new Date());
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const a = find(from), b = find(to), x: Record<string, string> = {};
    if (!a) x.from = "Choose an airport from the list."; if (!b) x.to = "Choose an airport from the list.";
    if (a && b && a.code === b.code) x.to = "Choose a different airport from the origin.";
    if (!validDay(out)) x.out = "Choose a departure date."; else if (out < today) x.out = "This date has passed.";
    if (round) { if (!validDay(back)) x.back = "Choose a return date."; else if (back < out) x.back = "The return is before the departure."; }
    setErr(x);
    if (a && b && !Object.keys(x).length) { setFrom(name(a)); setTo(name(b)); setRes({ from: a, to: b, out, back: round ? back : "", pax, cabin }); setTimeout(() => document.getElementById("results")?.scrollIntoView({ block: "start" }), 60); }
  };
  const map = useMemo(() => res && { points: [res.from, res.to].map((a, i): Point => ({ ref: a.code, kind: i ? "exp" : "dest", lat: a.lat, lng: a.lng, title: name(a) })), route: [arc(res.from, res.to)] }, [res]);
  const km = res ? distanceKm(res.from, res.to) : 0, mins = Math.round((km / 850) * 60 + 35), near = res && destinations.filter((d) => d.airport === res.to.code);
  return (
    <>
      <OnQuery onQuery={(q) => { const a = airportByCode[q.get("to") ?? ""], b = airportByCode[q.get("from") ?? ""]; if (a) setTo(name(a)); if (b) setFrom(name(b)); setOut((o) => q.get("out") ?? (o || addDays(toDay(new Date()), 30))); setBack((o) => q.get("back") ?? (o || addDays(toDay(new Date()), 35))); }} />
      <PageHead title="Find your flight">Set the route once, then compare it across the big flight search sites.</PageHead>
      <div className="wrap pb-24">
        <form noValidate onSubmit={submit} className="border border-line bg-white p-5 md:p-8">
          <fieldset className="mb-5 flex gap-6"><legend className="sr-only">Journey type</legend>{([[true, "Return"], [false, "One way"]] as const).map(([v, t]) => <label key={t} className="flex min-h-11 items-center gap-2"><input type="radio" name="trip" className="size-5 accent-ocean-deep" checked={round === v} onChange={() => setRound(v)} />{t}</label>)}</fieldset>
          <datalist id="airports">{airports.map((a) => <option key={a.code} value={name(a)}>{a.country}</option>)}</datalist>
          <div className="grid items-start gap-4 md:grid-cols-[1fr_auto_1fr]">
            <Field label="From" error={err.from}><input list="airports" className="field" placeholder="City or airport code" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
            <button type="button" className="icon-btn mx-auto md:mt-8" aria-label="Swap origin and destination" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight size={18} className="rotate-90 md:rotate-0" /></button>
            <Field label="To" error={err.to}><input list="airports" className="field" placeholder="City or airport code" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          </div>
          <div className="mt-4 grid grid-cols-2 items-start gap-4 lg:grid-cols-4">
            <Field label="Departure" error={err.out}><input type="date" className="field" min={today} value={out} onChange={(e) => { setOut(e.target.value); if (back < e.target.value) setBack(addDays(e.target.value || today, 5)); }} /></Field>
            <Field label="Return" error={round ? err.back : ""}><input type="date" className="field disabled:opacity-50" disabled={!round} min={out || today} value={round ? back : ""} onChange={(e) => setBack(e.target.value)} /></Field>
            <Field label="Passengers"><select className="field" value={pax} onChange={(e) => setPax(+e.target.value)}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n} {n === 1 ? "adult" : "adults"}</option>)}</select></Field>
            <Field label="Cabin"><select className="field" value={cabin} onChange={(e) => setCabin(e.target.value as Cabin)}>{Object.entries(CABINS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          </div>
          <button className="btn btn-solid mt-6 w-full sm:w-auto">Search flights</button>
        </form>
        <div className="mt-6"><Note title="No fares are shown here">VOYAGE is not connected to an airline data provider, so we do not display prices, schedules or seats. We work out the distance and pass your search to sites that hold live fares.</Note></div>
        {res && map && <section id="results" className="scroll-mt-28 pt-14" aria-live="polite">
          <h2 className="t-h2">{res.from.city} to {res.to.city}</h2>
          <p className="mt-2 text-mute-deep">{fmtDay(res.out)}{res.back && ` to ${fmtDay(res.back)}`}, {res.pax} {res.pax === 1 ? "adult" : "adults"}, {CABINS[res.cabin].toLowerCase()}</p>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <div><ul className="divide-y divide-line border-y border-line">{links(res).map(([t, h]) => <li key={t}><a href={h} target="_blank" rel="noopener" className="flex items-center justify-between gap-4 py-5 hover:text-ocean-deep"><span><span className="serif block text-[1.6rem] leading-tight">{t}</span><span className="text-mute-deep">See live fares and times</span></span><ExternalLink size={20} aria-hidden /></a></li>)}</ul>
              <dl className="mt-6 grid grid-cols-2 gap-4"><div><dt className="text-mute-deep">Distance</dt><dd className="serif text-[1.7rem]">{Math.round(km).toLocaleString("en-GB")} km</dd></div><div><dt className="text-mute-deep">Time in the air</dt><dd className="serif text-[1.7rem]">{Math.floor(mins / 60)} h {String(mins % 60).padStart(2, "0")}</dd></div></dl><p className="mt-2 text-sm text-mute-deep">Estimated for a direct flight along the shortest path. There may be no direct service on this route.</p>
              {near && near.length > 0 && <p className="mt-5">Arriving here for {near.map((d) => <a key={d.id} className="link" href={`../explore/${d.id}/`}>{d.name}</a>)}</p>}</div>
            <LazyMap label={`Route from ${res.from.city} to ${res.to.city}`} inline points={map.points} route={map.route} className="h-80 lg:h-[30rem]" />
          </div>
        </section>}
      </div>
    </>
  );
}
