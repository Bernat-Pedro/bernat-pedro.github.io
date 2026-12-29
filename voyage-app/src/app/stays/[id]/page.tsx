import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AMENITIES, PRICE_BANDS, stayById, stays } from "@/data/stays";
import { destById } from "@/data/destinations";
import { experiences } from "@/data/experiences";
import { Gallery } from "@/components/Gallery";
import { LazyMap } from "@/components/LazyMap";
import { AddToCollection, AddToTrip, SaveButton } from "@/components/actions";
import { ExpCard } from "@/components/cards";
import { meta } from "@/lib/meta";
import { bookingSearch } from "@/lib/util";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => stays.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: P) { const s = stayById[(await params).id], d = destById[s.dest]; return meta(`${s.name}, ${d.name}`, `${s.line} ${s.text.split(". ")[0]}.`, `/stays/${s.id}/`, s.photo); }
export default async function Page({ params }: P) {
  const s = stayById[(await params).id], d = destById[s.dest];
  const near = experiences.filter((e) => e.dest === d.id).slice(0, 3);
  return (
    <div className="wrap py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-[.94rem]"><Link className="link" href="/stays/">Stays</Link> / <Link className="link" href={`/explore/${d.id}/`}>{d.name}</Link></nav>
      <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
        <div>
          <h1 className="t-h1">{s.name}</h1><p className="lead mb-8 mt-3 text-mute-deep">{s.type} in {s.place}, {d.country}</p>
          <Gallery ids={[...new Set([s.photo, d.photo, ...d.gallery])]} />
          {!s.real && <p className="mt-3 text-[.94rem]">We do not hold openly licensed photographs of this property, so these show its surroundings.</p>}
          <p className="serif mt-12 text-[clamp(1.6rem,2.5vw,2.1rem)] leading-tight">{s.line}</p><p className="lead mt-5 max-w-[62ch]">{s.text}</p>
          <h2 className="t-h3 mt-10">Rooms</h2><p className="mt-2 max-w-[62ch]">{s.rooms}</p>
          <h2 className="t-h3 mt-10">Amenities</h2><ul className="mt-3 grid max-w-xl grid-cols-2 border-t border-line">{s.amenities.map((a) => <li key={a} className="border-b border-line py-2.5">{AMENITIES[a]}</li>)}</ul>
          <h2 className="t-h3 mb-4 mt-12">Location</h2>
          <LazyMap label={`Map showing ${s.name}`} inline maxZoom={13} className="h-96" points={[{ ref: `stay:${s.id}`, kind: "stay", lat: s.lat, lng: s.lng, title: s.name }]} /><p className="mt-3 text-sm text-mute-deep">Approximate position.</p>
        </div>
        <aside><div className="border border-line bg-white p-6 lg:sticky lg:top-28">
          <p className="text-mute-deep">Estimated price for two</p><p className="serif mt-1 text-[1.9rem] leading-tight">{PRICE_BANDS[s.band]}</p><p className="mt-1">a night</p>
          <p className="mt-4 text-[.94rem] text-mute-deep">An editorial estimate, not a live rate. Check price and availability with the booking site or the hotel.</p>
          <a className="btn btn-solid mt-6 w-full" href={bookingSearch(`${s.name} ${d.country}`)} target="_blank" rel="noopener">Check rates on Booking.com<ExternalLink size={16} aria-hidden /></a>
          <a className="btn btn-line mt-3 w-full" href={`https://www.google.com/search?q=${encodeURIComponent(`${s.name} ${s.place} official site`)}`} target="_blank" rel="noopener">Find the hotel’s own site<ExternalLink size={16} aria-hidden /></a>
          <div className="mt-6 grid gap-3 border-t border-line pt-6"><AddToTrip item={`stay:${s.id}`} /><div className="grid grid-cols-2 gap-3"><SaveButton item={`stay:${s.id}`} label /><AddToCollection item={`stay:${s.id}`} className="!px-3" /></div></div>
        </div></aside>
      </div>
      <section className="mt-20"><h2 className="t-h2 mb-10">Nearby in {d.name}</h2><div className={`grid gap-x-8 gap-y-12 sm:grid-cols-2 ${near.length > 2 ? "lg:grid-cols-3" : ""}`}>{near.map((e) => <ExpCard key={e.id} e={e} />)}</div></section>
    </div>
  );
}
