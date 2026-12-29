import { CollectionCard } from "@/components/cards";
import { MyCollections } from "@/components/MyCollections";
import { PageHead } from "@/components/ui";
import { collections } from "@/data/collections";
import { meta } from "@/lib/meta";
export const metadata = meta("Collections", "Curated groups of destinations, stays and experiences, and a place to build your own.", "/collections/", "hoian");
export default function Page() {
  return <><PageHead title="Collections" aside={<a className="btn btn-line" href="#mine">Your collections</a>}>Places that belong together, even when they are an ocean apart.</PageHead>
    <h2 className="sr-only">Curated by VOYAGE</h2><div className="wrap grid gap-5 pb-24 sm:grid-cols-2 lg:grid-cols-3">{collections.map((c) => <CollectionCard key={c.id} c={c} />)}</div>
    <section id="mine" className="bg-white py-16 md:py-24"><div className="wrap"><h2 className="t-h2 mb-8">Your collections</h2><MyCollections /></div></section></>;
}
