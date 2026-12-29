import Link from "next/link";
import { collections } from "@/data/collections";
import { Photo } from "@/components/Photo";
import { RefCard } from "@/components/cards";
import { AddToTrip } from "@/components/actions";
import { CopyCollection } from "@/components/CopyCollection";
import { meta } from "@/lib/meta";
import { resolve } from "@/lib/util";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => collections.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: P) { const id = (await params).id, d = collections.find((x) => x.id === id)!; return meta(d.title, `${d.line} ${d.text}`, `/collections/${id}/`, d.photo); }
export default async function Page({ params }: P) {
  const id = (await params).id, c = collections.find((x) => x.id === id)!;
  return <>
    <section className="on-dark relative isolate flex min-h-[60svh] items-end overflow-hidden text-white"><Photo id={c.photo} sizes="100vw" max={3840} priority className="absolute inset-0 -z-20 h-full w-full" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(32_35_33/.82),rgb(32_35_33/.3)_60%,rgb(32_35_33/.1))]" />
      <div className="wrap flex flex-wrap items-end justify-between gap-8 pb-12 pt-44"><div><h1 className="t-h1 max-w-[16ch]">{c.title}</h1><p className="lead mt-5 max-w-[52ch]">{c.text}</p></div><CopyCollection title={c.title} items={c.items} /></div></section>
    <h2 className="sr-only">In this collection</h2><section className="wrap grid gap-x-8 gap-y-14 py-16 sm:grid-cols-2 md:py-24 lg:grid-cols-3">{c.items.map((i) => { const r = resolve(i)!; return <RefCard key={i} item={i}><p className="mb-4 mt-2">{r.kind === "dest" ? r.dest.line : r.sub}</p><AddToTrip item={i} compact /></RefCard>; })}</section>
    <section className="wrap pb-24"><h2 className="t-h3 mb-4">More collections</h2><ul className="flex flex-wrap gap-x-7 gap-y-3">{collections.filter((x) => x.id !== c.id).map((x) => <li key={x.id}><Link className="link" href={`/collections/${x.id}/`}>{x.title}</Link></li>)}</ul></section></>;
}
