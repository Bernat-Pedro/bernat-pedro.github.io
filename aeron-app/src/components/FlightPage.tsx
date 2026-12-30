"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { aircraftById, aircraftByType, airlineByIcao, airlineOfCallsign } from "@/lib/catalog";
import { useLoad } from "@/lib/data";
import { demoById, lookupReg, relayProvider, relayUrl, type Flight } from "@/lib/flights";
import { arc, distanceKm } from "@/lib/geo";
import { looksLikeReg, toCallsign } from "@/lib/search";
import { duration } from "@/lib/units";
import { Ends, Facts, freshOf, phase, useRoute } from "./flightbits";
import { PlanView } from "./PlanView";
import { SearchBox } from "./Search";
import { Crumb, Failed, Fresh, Loading, None, Photo, Val } from "./ui";
const WorldMap = dynamic(() => import("./WorldMap"), { ssr: false });

type Ask = { demo?: string; callsign?: string; reg?: string };
export function FlightPage() {
  const [ask, setAsk] = useState<Ask | null>(null), [now, setNow] = useState(0), [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const read = () => { const p = new URLSearchParams(location.search), cs = p.get("callsign"), reg = p.get("reg")?.toUpperCase(); setAsk({ demo: p.get("demo") ?? undefined, callsign: cs ? (toCallsign(cs) ?? cs.toUpperCase()) : undefined, reg: reg && looksLikeReg(reg) ? reg : undefined }); };
    read(); setUrl(relayUrl()); setNow(Date.now()); const i = setInterval(() => { setNow(Date.now()); if (new URLSearchParams(location.search).toString() !== seen) { seen = new URLSearchParams(location.search).toString(); read(); } }, 1000); let seen = new URLSearchParams(location.search).toString(); return () => clearInterval(i);
  }, []);
  const demo = ask?.demo && now ? demoById(ask.demo, now) : null;
  const route = useRoute(ask?.callsign ?? null), reg = useLoad(ask?.reg ? `reg:${ask.reg}` : null, () => lookupReg(ask!.reg!));
  const [live, setLive] = useState<{ f: Flight | null; ok: boolean; done: boolean }>({ f: null, ok: true, done: false });
  useEffect(() => {
    if (!url || !ask || (!ask.callsign && !ask.reg)) return;
    let on = true; const p = relayProvider(url), go = () => p.find!(ask.callsign ? { callsign: ask.callsign } : { reg: ask.reg }).then((f) => on && setLive({ f, ok: true, done: true }), () => on && setLive((l) => ({ f: l.f, ok: false, done: true })));
    go(); const i = setInterval(() => { if (!document.hidden) go(); }, 10000); return () => { on = false; clearInterval(i); };
  }, [url, ask]);
  const f = demo ?? live.f, info = route.state === "ok" ? route.data : null, plan = demo?.plan;
  const a = plan ? plan.a : info?.from, b = plan ? plan.b : info?.to, km = a && b ? distanceKm(a, b) : null;
  const slow = Math.floor(now / 5000);
  const lines = useMemo(() => (a && b ? (f ? { done: arc(a, f), ahead: arc(f, b) } : { ahead: arc(a, b) }) : undefined), [a?.lat, a?.lon, b?.lat, b?.lon, slow]); // eslint-disable-line react-hooks/exhaustive-deps
  const fit = useMemo(() => (a && b ? arc(a, b, 24) : f ? ([[f.lon, f.lat]] as [number, number][]) : null), [a?.lat, a?.lon, b?.lat, b?.lon, !!f]); // eslint-disable-line react-hooks/exhaustive-deps
  const ac = plan ? aircraftById(plan.aircraftId) : aircraftByType(f?.type ?? (reg.state === "ok" ? (reg.data?.icaoType ?? null) : null)), al = ask?.callsign ? (airlineOfCallsign(ask.callsign) ?? (info?.airline ? airlineByIcao(info.airline.icao) : undefined)) : undefined;
  const title = ask?.demo ?? ask?.callsign ?? ask?.reg;
  useEffect(() => { if (title) document.title = `${title} | AERON`; }, [title]);
  if (!ask) return <div className="wrap"><Loading what="flight" /></div>;
  if (!title) return <div className="wrap max-w-3xl py-16"><h1 className="t-1">Look up a flight</h1><p className="lead mt-4">Enter a flight number, callsign or registration, such as VY1201 or EC-MBS.</p><div className="mt-8"><SearchBox autoFocus /></div></div>;
  return (
    <>
      <header className="wrap pb-8 pt-10"><Crumb href="/tracker/">Flight tracker</Crumb><h1 className="code mt-4 text-4xl tracking-normal md:text-5xl">{title}</h1>
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-mute">{f && <><Fresh state={freshOf(f, live.ok || f.simulated, now)} />{phase(f)}</>}{al && <Link className="link" href={`/airlines/${al.icao.toLowerCase()}/`}>{al.name}</Link>}{!al && info?.airline?.name}{info?.iata && <span>Sold as {info.iata}</span>}</p>
        {demo && <p className="mt-3 max-w-2xl text-mute">This flight is simulated by AERON to demonstrate the tracker. The airports are real. The flight is not.</p>}</header>
      <div className="wrap grid gap-10 pb-20 lg:grid-cols-[1.55fr_1fr]">
        <div>
          {a && b ? <><WorldMap className="h-[24rem] rounded-[4px] border border-line md:h-[32rem]" label="Route map" flights={f ? [f] : []} selected={f?.id} lines={lines} fit={fit} /><p className="mt-3 text-sm text-mute">Shortest path between the airports. Aircraft follow filed routes, which are usually longer.</p></>
            : f ? <WorldMap className="h-[24rem] rounded-[4px] border border-line md:h-[32rem]" label="Position map" flights={[f]} selected={f.id} fit={fit} />
            : route.state === "loading" || reg.state === "loading" ? <Loading what="details" />
            : route.state === "error" || reg.state === "error" ? <Failed what="This lookup" retry={() => { route.state === "error" ? location.reload() : reg.retry(); }} />
            : reg.state === "ok" && reg.data ? null
            : <div className="panel p-6"><h2 className="t-3">{ask.demo ? "This demonstration flight is on the ground" : "No record found"}</h2><p className="mt-2 text-mute">{ask.demo ? "Simulated flights turn round and depart again. Choose another on the tracker." : ask.reg ? "The registry source has no aircraft with this registration." : "The route source has no entry for this callsign. Many airlines use callsigns that differ from the number on the ticket."}</p><Link href="/tracker/" className="btn btn-sm mt-5">Open the tracker</Link></div>}
          {ac && <section className="mt-12 grid items-center gap-8 sm:grid-cols-[1fr_1fr]"><div><h2 className="t-3">{ac.maker} {ac.name}</h2><p className="mt-2 text-mute">{ac.desc}</p><Link className="link mt-4 inline-block" href={`/aircraft/${ac.id}/`}>Full specifications</Link></div>{ac.photo ? <Photo photo={ac.photo} alt={`${ac.maker} ${ac.name}`} sizes="(min-width:1024px) 27vw, 90vw" className="aspect-[3/2] w-full" /> : <PlanView a={ac} className="max-h-56 w-full" />}</section>}
        </div>
        <aside className="space-y-8">
          {(plan || info) && <section className="panel p-5"><h2 className="sr-only">Route</h2>{plan ? <Ends from={{ iata: plan.from, city: "Origin" }} to={{ iata: plan.to, city: "Destination" }} /> : <Ends from={info!.from} to={info!.to} />}
            <dl className="mt-5 grid grid-cols-2 gap-x-5"><div className="row py-2.5"><dt className="text-sm text-mute">Great-circle distance</dt><dd><Val q="distance" v={km} /></dd></div><div className="row py-2.5"><dt className="text-sm text-mute">Typical time at 850 km/h</dt><dd>{km ? duration(km / 850 + 0.5) : <None />}</dd></div></dl>
            {info && <p className="mt-3 text-sm text-mute">Usual route for this callsign, from <a className="link" href="https://www.adsbdb.com">adsbdb</a>. It is not a schedule, and today’s flight may differ. Time is our estimate and includes 30 minutes for climb and approach.</p>}</section>}
          {reg.state === "ok" && reg.data && <section className="panel p-5"><h2 className="t-3">Registration record</h2><dl className="mt-3">{([["Aircraft", `${reg.data.maker} ${reg.data.type}`], ["Type code", <span key="t" className="code">{reg.data.icaoType}</span>], ["Owner or operator", reg.data.owner], ["Mode S address", <span key="m" className="code">{reg.data.hex}</span>]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="row py-2.5"><dt className="text-sm text-mute">{k}</dt><dd>{v || <None />}</dd></div>)}</dl><p className="mt-3 text-sm text-mute">From <a className="link" href="https://www.adsbdb.com">adsbdb</a>, a community database. Ownership can be out of date.</p></section>}
          <section className="panel p-5"><h2 className="t-3 mb-3">Position</h2>{f ? <Facts f={f} ok={live.ok || f.simulated} now={now} /> : <p className="text-mute">{!url ? "Real positions are not connected yet, so AERON cannot say where this aircraft is." : !live.done ? "Looking for this aircraft" : live.ok ? "Not being received now. It may be on the ground, finished, or outside receiver coverage." : "The position network is not answering."}</p>}</section>
        </aside>
      </div>
    </>
  );
}
