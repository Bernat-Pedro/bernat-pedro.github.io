import Link from "next/link";
import { notFound } from "next/navigation";
import { Scale, SpecTables } from "@/components/AircraftViews";
import { PlanView } from "@/components/PlanView";
import { Crumb, Photo } from "@/components/ui";
import { aircraft, aircraftById, CATEGORY } from "@/lib/catalog";
import { meta } from "@/lib/meta";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => aircraft.map((a) => ({ id: a.id }));
export async function generateMetadata({ params }: P) { const a = aircraftById((await params).id)!; return meta(`${a.maker} ${a.name}`, `${a.maker} ${a.name}: dimensions, range, weight, engines and history, with a source for every figure. ${a.desc}`.slice(0, 200), `/aircraft/${a.id}/`, a.photo ?? undefined); }
export default async function Page({ params }: P) {
  const a = aircraftById((await params).id); if (!a) notFound();
  const kin = aircraft.filter((x) => x.id !== a.id && x.category === a.category).sort((x, y) => Number(y.wiki === a.wiki) - Number(x.wiki === a.wiki) || Math.abs((x.length ?? 0) - (a.length ?? 0)) - Math.abs((y.length ?? 0) - (a.length ?? 0))).slice(0, 4);
  return (
    <>
      <header className="wrap grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[1fr_1.45fr]">
        <div><Crumb href="/aircraft/">Aircraft</Crumb><p className="mt-7 text-lg text-mute">{a.maker}</p><h1 className="t-1 mt-1">{a.name}</h1><p className="lead mt-6 !text-ice">{a.desc}</p><p className="mt-5 text-mute">{CATEGORY[a.category]}{a.icao.length > 0 && <>. ICAO type code <span className="code">{a.icao.join(", ")}</span></>}</p><Link className="btn btn-solid mt-8" href={`/aircraft/compare/?a=${a.id},${kin[0]?.id ?? "a320"}`}>Compare</Link></div>
        {a.photo ? <Photo photo={a.photo} alt={`${a.maker} ${a.name}`} priority sizes="(min-width:1024px) 56vw, 92vw" className="aspect-[3/2] w-full" /> : <div className="grid aspect-[3/2] place-items-center bg-navy p-10"><PlanView a={a} className="h-full max-h-[24rem] w-full text-ice" /></div>}
      </header>
      <section className="border-t border-line"><div className="wrap grid gap-14 py-16 lg:grid-cols-[1.45fr_1fr]"><div><h2 className="t-2 mb-8">Specifications</h2><SpecTables a={a} /><p className="mt-6 text-sm text-mute">Figures are for one representative configuration. Seats, weights and range vary with the version and the operator.</p></div>
        <aside className="space-y-14"><div><h2 className="t-3 mb-6">To scale</h2><Scale a={a} /></div><div><h2 className="t-3">Similar aircraft</h2><ul className="mt-3">{kin.map((k) => <li key={k.id} className="row"><Link href={`/aircraft/${k.id}/`} className="flex items-center gap-5 py-3 hover:text-blue"><PlanView a={k} className="h-12 w-14 shrink-0" color="#9baec1" /><span>{k.maker} {k.name}</span></Link></li>)}</ul></div></aside></div></section>
    </>
  );
}
