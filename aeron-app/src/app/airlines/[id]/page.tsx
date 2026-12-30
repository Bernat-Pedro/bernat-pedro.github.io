import Link from "next/link";
import { notFound } from "next/navigation";
import { Codes } from "@/components/AirlineViews";
import { Crumb, Fresh, None } from "@/components/ui";
import { airlineByIcao, airlines, country } from "@/lib/catalog";
import { meta } from "@/lib/meta";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => airlines.map((a) => ({ id: a.icao.toLowerCase() }));
export async function generateMetadata({ params }: P) { const a = airlineByIcao((await params).id.toUpperCase())!; return meta(a.name, `${a.name} (${a.iata}, ${a.icao}), ${country(a.country)}: hubs, alliance, founding year and historical route network.`, `/airlines/${a.icao.toLowerCase()}/`); }
export default async function Page({ params }: P) {
  const a = airlineByIcao((await params).id.toUpperCase()); if (!a) notFound();
  const max = Math.max(...a.types2014.map((t) => t[1]), 1), total = a.types2014.reduce((s, t) => s + t[1], 0);
  const peers = airlines.filter((x) => x.icao !== a.icao && (x.country === a.country || (a.alliance && x.alliance === a.alliance))).sort((x, y) => Number(y.country === a.country) - Number(x.country === a.country) || y.routes2014 - x.routes2014).slice(0, 6);
  return (
    <>
      <header className="wrap pb-14 pt-10"><Crumb href="/airlines/">Airlines</Crumb><h1 className="t-1 mt-5">{a.name}</h1><p className="lead mt-3">{country(a.country)}</p>
        <dl className="mt-10 grid grid-cols-2 gap-x-8 md:grid-cols-3 lg:grid-cols-5">{([["IATA / ICAO", <span key="c" className="code">{a.iata} / {a.icao}</span>], ["Founded", a.founded ?? <None key="f" />], ["Headquarters", a.hq ?? <None key="h" />], ["Alliance", a.alliance ?? <None key="a">None recorded</None>], ["Current fleet", <None key="fl">No open source yet</None>]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="row py-3"><dt className="text-sm text-mute">{k}</dt><dd className="mt-0.5 text-lg">{v}</dd></div>)}</dl></header>
      <section className="border-t border-line"><div className="wrap grid gap-14 py-14 lg:grid-cols-[1fr_1.6fr]">
        <div><h2 className="t-2 mb-3">Hubs</h2>{a.hubs.length ? <Codes codes={a.hubs} /> : <p className="text-mute">Wikidata records no hub for this airline.</p>}<p className="mt-3 text-sm text-mute">Company facts: <a className="link" href={`https://www.wikidata.org/wiki/${a.wd}`}>Wikidata</a>. The hub list may be incomplete.</p></div>
        <div><div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="t-2">Network in June 2014</h2><Fresh state="HISTORICAL" /></div>
          {a.routes2014 ? <><p className="mt-4 text-mute">{a.name} served {a.dest2014} airports on {a.routes2014} airport pairs in the OpenFlights snapshot. It is the most recent open route dataset, and does not describe the airline today.</p>
            <div className="mt-8 grid gap-10 sm:grid-cols-2"><div><h3 className="t-3 mb-2">Busiest airports then</h3><Codes codes={a.top2014} /></div>
              <div><h3 className="t-3">Aircraft on those routes</h3><p className="mt-1 text-sm text-mute">Share of route entries that list each type. An entry can list several, so this is not a fleet count.</p><ul className="mt-4 space-y-3">{a.types2014.slice(0, 6).map(([t, n]) => <li key={t}><div className="flex justify-between gap-4"><span>{t}</span><span className="num text-mute">{Math.round((n / total) * 100)}%</span></div><div className="mt-1.5 h-1.5 bg-surface"><div className="h-full bg-blue" style={{ width: `${(n / max) * 100}%` }} /></div></li>)}</ul></div></div></>
            : <p className="mt-4 max-w-xl text-mute">The 2014 snapshot has no routes for {a.name}. It may have started later, fly cargo, or appear under a partner’s code.</p>}</div></div></section>
      {peers.length > 0 && <section className="border-t border-line"><div className="wrap py-14"><h2 className="t-2">Related airlines</h2><ul className="mt-5 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{peers.map((p) => <li key={p.icao} className="row"><Link className="flex justify-between gap-4 py-3 hover:text-blue" href={`/airlines/${p.icao.toLowerCase()}/`}><span>{p.name}</span><span className="text-mute">{p.country === a.country ? country(p.country) : p.alliance}</span></Link></li>)}</ul></div></section>}
    </>
  );
}
