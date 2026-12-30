"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import factsJson from "@/data/facts.json";
import { aircraft, aircraftById, airlines, country } from "@/lib/catalog";
import { demoAll, type Flight } from "@/lib/flights";
import { sitePhotos } from "@/lib/photo";
import { airportHref } from "@/lib/search";
import type { Runway } from "@/lib/types";
import { Lineup } from "./PlanView";
import { RunwayPlan } from "./RunwayPlan";
import { SearchBox } from "./Search";
import { Fresh, Photo, Val } from "./ui";
const WorldMap = dynamic(() => import("./WorldMap"), { ssr: false });
type Fact = { iata: string; name: string; city: string; country: string };
const facts = factsJson as unknown as { counts: Record<string, number>; highest: Fact & { ft: number }; lowest: Fact & { ft: number }; north: Fact & { lat: number }; south: Fact & { lat: number }; runway: Fact & { ft: number }; runwayCount: Fact & { n: number }; layouts: Record<string, Fact & { rw: Runway[] }> };

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-midnight">
      <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-[58%]" aria-hidden="true"><Photo photo={sitePhotos.hero} alt="" credit={false} priority sizes="(min-width:1024px) 75vw, 100vw" className="aspect-[3/2] w-full !bg-transparent object-[30%_50%] lg:aspect-auto lg:h-[max(42rem,calc(100svh-9rem))]" style={{ maskImage: "linear-gradient(to right, transparent, #000 24%, #000 86%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 80%, transparent)", maskComposite: "intersect" }} /></div>
      <div className="wrap relative -mt-10 flex flex-col justify-end pb-16 lg:mt-0 lg:min-h-[max(42rem,calc(100svh-9rem))] lg:pb-24">
        <h1 className="t-hero max-w-[7.200em] text-white">See the world in flight.</h1>
        <p className="lead mt-7 max-w-[27rem] !text-ice">Explore aircraft, follow flight activity and understand the aviation world through one platform.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link href="/tracker/" className="btn btn-solid">Open the flight tracker</Link><Link href="/about/" className="btn bg-midnight/60">Discover AERON</Link></div>
      </div>
    </section>
  );
}
export function Find() {
  const c = facts.counts;
  return <section className="border-y border-line bg-navy"><div className="wrap grid items-center gap-x-14 gap-y-6 py-9 lg:grid-cols-[1fr_1.1fr]"><p className="text-lg text-mute"><b className="num font-medium text-white">{c.airports.toLocaleString("en-GB")}</b> airports in {c.countries} countries and territories, <b className="num font-medium text-white">{c.runways.toLocaleString("en-GB")}</b> runways, <b className="num font-medium text-white">{c.airlines}</b> airlines and <b className="num font-medium text-white">{c.aircraft}</b> aircraft types.</p><SearchBox inline /></div></section>;
}
export function GlobePreview() {
  const [f, setF] = useState<Flight[]>([]);
  useEffect(() => { const t = () => { if (!document.hidden) setF(demoAll(Date.now())); }; t(); const i = setInterval(t, 4000); return () => clearInterval(i); }, []);
  return <section className="wrap grid items-center gap-10 py-20 lg:grid-cols-[1fr_1.35fr] lg:py-28"><div><h2 className="t-1">One map for everything in the air</h2><p className="lead mt-6">Pick an aircraft to see its altitude, speed, heading and route. Filter by region, altitude or category, or switch to the list if you prefer reading to panning.</p><Link href="/tracker/" className="btn mt-8">Browse the map and list</Link></div>
    <div><WorldMap still spin globe flights={f} start={{ lat: 28, lon: -20, zoom: 1.9 }} label="Globe with simulated flights" className="aspect-square max-h-[38rem] w-full !bg-transparent" /><p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-mute"><Fresh state="DEMONSTRATION" />These {f.length || ""} flights are simulated.</p></div></section>;
}
const LINE = ["cessna-172s", "e190", "a320neo", "787-9", "a380-800"];
export function Sizes() {
  const l = LINE.map((i) => aircraftById(i)!);
  return <section className="light"><div className="wrap py-20 lg:py-28"><div className="flex flex-wrap items-end justify-between gap-6"><h2 className="t-1 max-w-2xl">How big is an A380, really?</h2><Link className="btn" href={`/aircraft/compare/?a=${LINE.slice(1).join(",")}`}>Compare aircraft</Link></div>
    <div className="mt-14"><Lineup list={l} light /></div>
    <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">{l.map((a) => <li key={a.id} className="border-t border-ink-line pt-3"><Link className="font-medium hover:text-ink-blue" href={`/aircraft/${a.id}/`}>{a.maker} {a.name}</Link><span className="block text-ink-mute">{a.length} m long, {a.span} m across</span></li>)}</ul>
    <p className="mt-8 text-sm text-ink-mute">Outlines share one scale and are computed from length and wingspan. All {aircraft.length} types have a source for every figure.</p></div></section>;
}
export function Airports() {
  const rec: [string, Fact, React.ReactNode][] = [["Highest", facts.highest, <Val key="h" q="elevation" v={facts.highest.ft} />], ["Longest runway", facts.runway, <Val key="r" q="runway" v={facts.runway.ft} />], ["Most runways", facts.runwayCount, facts.runwayCount.n], ["Furthest north", facts.north, `${facts.north.lat.toFixed(1)}° N`], ["Furthest south", facts.south, `${Math.abs(facts.south.lat).toFixed(1)}° S`], ["Lowest", facts.lowest, <Val key="l" q="elevation" v={facts.lowest.ft} />]];
  return <section className="wrap py-20 lg:py-28"><h2 className="t-1 max-w-3xl">Every airport has a shape</h2><p className="lead mt-6">Runways point where the wind blows and where the land allows. These six are drawn from surveyed coordinates at one scale.</p>
    <ul className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">{Object.values(facts.layouts).map((a) => <li key={a.iata}><Link href={airportHref(a.iata)} className="group block"><RunwayPlan rw={a.rw} size={8800} labels={false} label={`Runway layout of ${a.name}`} className="block aspect-square w-full" /><span className="mt-3 block group-hover:text-blue">{a.city}</span><span className="code text-sm text-mute">{a.iata}</span></Link></li>)}</ul>
    <h3 className="t-3 mt-20">Records in the dataset</h3><dl className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{rec.map(([t, a, v]) => <div key={t} className="row flex items-baseline justify-between gap-4 py-4"><div className="min-w-0"><dt className="text-sm text-mute">{t}</dt><dd><Link className="hover:text-blue" href={airportHref(a.iata)}>{a.name}</Link><span className="block text-sm text-mute">{a.country}</span></dd></div><dd className="shrink-0 text-xl">{v}</dd></div>)}</dl>
    <p className="mt-5 text-sm text-mute">Among airports with an IATA code that are large or have scheduled service. Source: OurAirports.</p><Link href="/airports/" className="btn mt-8">Browse all airports</Link></section>;
}
export function Featured() {
  const a = aircraftById("787-9")!;
  return <section className="border-t border-line bg-navy"><div className="wrap grid items-center gap-10 py-20 lg:grid-cols-[1.5fr_1fr] lg:py-24"><Photo photo={a.photo!} alt="Japan Airlines Boeing 787-9 climbing out of Boston" sizes="(min-width:1024px) 56vw, 92vw" className="aspect-[16/10] w-full" /><div><h2 className="t-1">{a.maker} 787-9</h2><p className="lead mt-5">About half of its airframe by weight is composite, and electrical systems replace the air other jets bleed from their engines.</p><dl className="mt-7">{([["Range", <Val key="r" q="distance" v={a.range} />], ["Length", <Val key="l" q="length" v={a.length} />], ["Maximum take-off weight", <Val key="m" q="mass" v={a.mtow} />]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="row flex justify-between gap-4 py-3"><dt className="text-mute">{k}</dt><dd>{v}</dd></div>)}</dl><Link href={`/aircraft/${a.id}/`} className="btn mt-7">See the full profile</Link></div></div></section>;
}
export function Oldest() {
  const l = [...airlines].filter((a) => a.founded).sort((a, b) => a.founded! - b.founded!), first = l.filter((a) => a.founded! <= 1929).slice(0, 14);
  return <section className="wrap py-20 lg:py-28"><div className="grid gap-10 lg:grid-cols-[1fr_1.7fr]"><div><h2 className="t-1">A century of airlines</h2><p className="lead mt-6">KLM and Avianca both date from 1919, 33 years before the first jet airliner entered service.</p><Link href="/airlines/" className="btn mt-8">Browse {airlines.length} airlines</Link></div>
    <ol className="grid gap-x-10 sm:grid-cols-2">{first.map((a) => <li key={a.icao} className="row"><Link href={`/airlines/${a.icao.toLowerCase()}/`} className="flex items-baseline gap-5 py-3 hover:text-blue"><span className="num text-xl text-blue">{a.founded}</span><span className="min-w-0"><span className="block truncate">{a.name}</span><span className="block text-sm text-mute">{country(a.country)}</span></span></Link></li>)}</ol></div><p className="mt-5 text-sm text-mute">Founding years from Wikidata. Some airlines count a predecessor company.</p></section>;
}
export function Honest() {
  return <section className="relative isolate overflow-hidden"><Photo photo={sitePhotos.clouds} alt="" credit={false} sizes="100vw" className="absolute inset-0 -z-20 h-full w-full" /><div className="absolute inset-0 -z-10 bg-midnight/75" /><div className="wrap py-28 lg:py-40"><h2 className="t-1 max-w-3xl text-white">If we do not know it, we say so.</h2><p className="lead mt-6 !text-ice">Every figure in AERON names its source. Missing values are shown as not available, old records carry their date, and simulated flights are labelled as simulated.</p><Link href="/methodology/" className="btn mt-9 bg-midnight/50">Read the methodology</Link></div></section>;
}
