import Link from "next/link";
import { destinations, destById, CLIMATES, STYLES } from "@/data/destinations";
import { stays } from "@/data/stays";
import { experiences } from "@/data/experiences";
import { articles } from "@/data/journal";
import { airportByCode } from "@/data/airports";
import { Photo } from "@/components/Photo";
import { SeasonChart } from "@/components/Season";
import { Weather } from "@/components/Weather";
import { DestMap } from "@/components/DestMap";
import { AddToCollection, AddToTrip, SaveButton } from "@/components/actions";
import { ArticleCard, DestCard, ExpCard, StayCard } from "@/components/cards";
import { meta } from "@/lib/meta";
import { monthsText } from "@/lib/util";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => destinations.map((d) => ({ id: d.id }));
export async function generateMetadata({ params }: P) { const d = destById[(await params).id]; return meta(`${d.name}, ${d.country}`, `${d.line} Best time to visit, what to see, where to stay and what it costs.`, `/explore/${d.id}/`, d.photo); }

export default async function Page({ params }: P) {
  const d = destById[(await params).id];
  const st = stays.filter((s) => s.dest === d.id), xs = experiences.filter((e) => e.dest === d.id), story = articles.find((a) => a.dests.includes(d.id));
  const a = airportByCode[d.airport];
  const facts: [string, string][] = [["Best time", monthsText(d.months)], ["Stay for", `${d.days[0]} to ${d.days[1]} days`], ["Daily budget", `About €${d.perDay} per person`], ["Climate", CLIMATES[d.climate]], ["Nearest airport", `${a.city} (${a.code})`], ["Currency", d.currency]];
  return (
    <div id="top">
      <section className="on-dark relative isolate flex min-h-[74svh] items-end overflow-hidden text-white">
        <Photo id={d.photo} sizes="100vw" max={3840} priority className="absolute inset-0 -z-20 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(32_35_33/.82),rgb(32_35_33/.28)_50%,rgb(32_35_33/.08))]" />
        <div className="wrap flex flex-wrap items-end justify-between gap-8 pb-10 pt-52 md:pb-14">
          <div><h1 className="h-display max-w-[12ch]">{d.name}</h1><p className="lead mt-4">{d.region === d.country || d.region === d.name ? d.country : `${d.region}, ${d.country}`}</p></div>
          <div className="flex flex-wrap gap-3"><AddToTrip item={`dest:${d.id}`} className="!border-white !bg-white !text-ink" /><SaveButton item={`dest:${d.id}`} label className="btn-ghost !border-white/70" /></div>
        </div>
      </section>
      <dl className="wrap grid grid-cols-2 border-b border-line md:grid-cols-3 lg:grid-cols-6">{facts.map(([k, v]) => <div key={k} className="py-5 pr-4"><dt className="text-[.92rem] text-mute-deep">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>)}</dl>

      <section className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div><p className="serif text-[clamp(1.65rem,2.7vw,2.35rem)] leading-[1.22]">{d.intro}</p><p className="lead mt-8 max-w-[62ch]">{d.overview}</p>
          <p className="mt-8 flex flex-wrap gap-x-5 gap-y-2">{d.styles.map((s) => <Link key={s} className="link" href={`/explore/?style=${s}`}>{STYLES[s]}</Link>)}</p></div>
        <div><h2 className="t-h3 mb-4">Local advice</h2><ul className="divide-y divide-line border-y border-line">{d.tips.map((t) => <li key={t} className="py-4">{t}</li>)}</ul></div>
      </section>

      <section className="wrap grid gap-5 md:grid-cols-12">{d.gallery.slice(0, 2).map((g, i) => <div key={g} className={i === 0 ? (d.gallery.length > 1 ? "md:col-span-7" : "md:col-span-12") : "md:col-span-5 md:mt-20"}><Photo id={g} sizes="(min-width:768px) 56vw, 92vw" className="aspect-[4/3] w-full" /></div>)}</section>

      <section className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div><h2 className="t-h2">When to go</h2><p className="lead mb-8 mt-5 max-w-[60ch]">{d.season}</p><SeasonChart months={d.months} highs={d.highs} /></div>
        <div className="space-y-6"><Weather lat={d.lat} lng={d.lng} name={d.name} />
          <div className="bg-white p-6"><h3 className="t-h3">What it costs</h3><p className="mt-3"><strong>About €{d.perDay}</strong> per person per day for a comfortable room shared by two, meals, local transport and one paid sight. Flights are not included.</p><p className="mt-3 text-sm text-mute-deep">Editorial estimate, not a quote. Prices move with the season.</p><p className="mt-4 flex flex-wrap gap-5"><Link className="link" href={`/flights/?to=${d.airport}`}>Find flights</Link><Link className="link" href="/budget/">Plan a budget</Link></p></div></div>
      </section>

      <section className="bg-white py-16 md:py-24"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]"><h2 className="t-h2">What to see</h2><dl className="divide-y divide-line border-y border-line">{d.sights.map(([n, t]) => <div key={n} className="grid gap-1 py-4 sm:grid-cols-[15rem_1fr] sm:gap-6"><dt className="serif text-[1.45rem] leading-tight">{n}</dt><dd>{t}</dd></div>)}</dl></div></section>

      <section className="wrap py-16 md:py-24"><h2 className="t-h2 mb-8">On the map</h2><DestMap id={d.id} /></section>

      <section className="wrap pb-16 md:pb-24"><h2 className="t-h2 mb-10">Experiences</h2><div className={`grid gap-x-8 gap-y-12 sm:grid-cols-2 ${xs.length > 2 ? "lg:grid-cols-3" : ""}`}>{xs.map((e) => <ExpCard key={e.id} e={e} />)}</div></section>

      <section className="bg-sand py-16 md:py-24"><div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20"><div><h2 className="t-h2 mb-8">Where to stay</h2>{st.map((s) => <StayCard key={s.id} s={s} />)}</div>
        {story ? <div><h2 className="t-h2 mb-8">Read first</h2><ArticleCard a={story} /></div> : <div className="self-center"><h2 className="t-h2">Make it a trip</h2><p className="lead mt-4 max-w-[40ch]">Add {d.name} to an itinerary, then fill the days with the places on this page.</p><div className="mt-6 flex flex-wrap gap-3"><AddToTrip item={`dest:${d.id}`} /><AddToCollection item={`dest:${d.id}`} /></div></div>}</div></section>

      <section className="wrap py-16 md:py-24"><h2 className="t-h2 mb-10">You may also like</h2><div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{d.related.map((r) => <DestCard key={r} d={destById[r]} />)}</div></section>
    </div>
  );
}
