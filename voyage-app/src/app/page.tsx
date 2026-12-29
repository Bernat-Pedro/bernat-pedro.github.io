import Link from "next/link";
import { HomeHero } from "@/components/HomeHero";
import { StylePicker } from "@/components/StylePicker";
import { ArticleCard, CollectionCard, DestCard, StayCard } from "@/components/cards";
import { Photo } from "@/components/Photo";
import { SeasonLine } from "@/components/Season";
import { Rail } from "@/components/ui";
import { Newsletter } from "@/components/Newsletter";
import { destById } from "@/data/destinations";
import { stayById } from "@/data/stays";
import { expById } from "@/data/experiences";
import { collections } from "@/data/collections";
import { articles } from "@/data/journal";
import { costText } from "@/lib/util";

const Head = ({ title, text, href, link }: { title: string; text?: string; href: string; link: string }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-12"><div><h2 className="t-h2 max-w-[20ch]">{title}</h2>{text && <p className="mt-3 max-w-[56ch] text-mute-deep">{text}</p>}</div><Link className="link" href={href}>{link}</Link></div>
);

export default function Home() {
  const lead = destById.patagonia;
  const xp = ["petra", "inari-night", "balloon-serengeti", "pasteis", "orsay"].map((i) => expById[i]);
  return (
    <>
      <HomeHero />
      <section className="wrap py-20 md:py-28">
        <Head title="Featured destinations" text="The thin line beside each name is its year, January to December. The tall gold marks are the months to go." href="/explore/" link="All 24 destinations" />
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
          <article className="group relative lg:col-span-7">
            <div className="aspect-[4/3] overflow-hidden lg:aspect-auto lg:h-[calc(100%-9rem)] lg:min-h-[32rem]"><Photo id={lead.photo} decorative sizes="(min-width:1024px) 58vw, 92vw" className="h-full w-full transition-transform duration-700 group-hover:scale-[1.02]" /></div>
            <div className="mt-5 flex items-baseline justify-between gap-4"><h3 className="t-h2"><Link href="/explore/patagonia/" className="after:absolute after:inset-0">{lead.name}</Link></h3><SeasonLine months={lead.months} /></div>
            <p className="mt-1 text-mute-deep">{lead.country}</p><p className="mt-2 max-w-[60ch]">{lead.line}</p>
          </article>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1"><DestCard d={destById.marrakech} ratio="aspect-[4/3]" /><DestCard d={destById.positano} ratio="aspect-[4/3]" /></div>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-3 lg:col-span-12"><DestCard d={destById.kyoto} /><DestCard d={destById.bled} /><DestCard d={destById.borabora} /></div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28"><div className="wrap"><h2 className="t-h2 mb-10">Explore by travel style</h2><StylePicker /></div></section>

      <section className="wrap py-20 md:py-28">
        <Head title="Exceptional stays" text="Hotels, inns and lodges with a reason to exist. Price ranges are our estimates, so check the current rate before you book." href="/stays/" link="All stays" />
        <Rail label="Exceptional stays">{["nusfjord", "la-mamounia", "toplice", "raffles", "fs-bora-bora", "terra-nostra", "alfonso-xiii"].map((i) => <StayCard key={i} s={stayById[i]} className="w-[82vw] sm:w-[25rem]" />)}</Rail>
      </section>

      <section className="bg-sand py-20 md:py-28"><div className="wrap">
        <Head title="Experiences worth travelling for" href="/experiences/" link="All experiences" />
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-6">
          {xp.map((e, i) => <article key={e.id} className={`group relative ${i < 2 ? "md:col-span-3" : "md:col-span-2"}`}>
            <div className={`overflow-hidden ${i < 2 ? "aspect-[3/2]" : "aspect-[4/3]"}`}><Photo id={e.photo} decorative sizes="(min-width:768px) 48vw, 92vw" className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" /></div>
            <h3 className="t-h3 mt-4"><Link href={`/experiences/?at=${e.id}#${e.id}`} className="after:absolute after:inset-0">{e.title}</Link></h3>
            <p className="mt-1 text-mute-deep">{destById[e.dest].name}, {destById[e.dest].country}</p><p className="mt-2 text-[.94rem]">{e.hours}. {costText(e.cost)}.</p>
          </article>)}
        </div>
      </div></section>

      <section className="wrap py-20 md:py-28">
        <Head title="Curated collections" href="/collections/" link="All collections" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{collections.filter((c) => c.home).map((c, i) => <div key={c.id} className={i % 2 ? "lg:mt-14" : ""}><CollectionCard c={c} tall /></div>)}</div>
      </section>

      <section className="on-dark bg-ocean-deep text-white"><div className="wrap grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <h2 className="t-h1">Plan your next journey</h2>
          <p className="lead mt-6 max-w-[46ch]">Choose where and when. Then drag stays, experiences and your own plans into each day, keep an eye on the budget, and see the whole route on a map.</p>
          <p className="mt-4 max-w-[46ch]">You can start without an account. Trips are kept in your browser until you decide otherwise.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Link href="/planner/?new=1" className="btn btn-light">Plan a trip</Link><Link href="/planner/?sample=1" className="btn btn-ghost">Try a sample trip</Link></div>
        </div>
        <div className="bg-ivory p-5 text-ink sm:p-8">
          <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-3"><h3 className="t-h3">Kyoto in November</h3><span className="text-[.94rem] text-mute-deep">Sample</span></div>
          {[["Day 1", [["09:00", "Arrive at Kansai, train to Kyoto"], ["20:00", expById["inari-night"].title]]], ["Day 2", [["07:00", expById.arashiyama.title], ["13:00", "Lunch by the river"]]], ["Day 3", [["06:30", "Kiyomizu-dera as it opens"], ["15:00", "Nishiki Market"]]]].map(([d, items]) => (
            <div key={d as string} className="grid grid-cols-[4.5rem_1fr] border-b border-line py-4"><h4 className="font-semibold">{d as string}</h4><ul className="space-y-1.5">{(items as string[][]).map(([t, x]) => <li key={x} className="flex gap-4"><span className="tabular-nums text-mute-deep">{t}</span>{x}</li>)}</ul></div>
          ))}
          <p className="flex justify-between pt-4"><span>In season</span><SeasonLine months={destById.kyoto.months} /></p>
        </div>
      </div></section>

      <section className="wrap py-20 md:py-28">
        <Head title="From the journal" href="/journal/" link="All stories" />
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-[1.7fr_1fr]"><ArticleCard a={articles[0]} lead /><div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-1"><ArticleCard a={articles[1]} /><ArticleCard a={articles[2]} /></div></div>
      </section>

      <section className="border-t border-line bg-white"><div className="wrap grid gap-8 py-16 md:py-20 lg:grid-cols-2 lg:items-center lg:gap-20"><div><h2 className="t-h2">A letter worth opening</h2><p className="mt-3 max-w-[48ch] text-mute-deep">One place, one season and one good meal, once a month.</p></div><Newsletter /></div></section>
    </>
  );
}
