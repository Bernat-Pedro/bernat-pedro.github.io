import Link from "next/link";
import { Photo } from "@/components/Photo";
import { meta } from "@/lib/meta";
export const metadata = meta("About", "VOYAGE is a travel guide and planner in one place: choose well, then plan it properly.", "/about/", "skye");
export default function Page() {
  return <>
    <section className="wrap grid gap-10 pb-14 pt-14 md:pt-20 lg:grid-cols-[1.2fr_1fr] lg:items-end"><h1 className="h-display max-w-[11ch]">Discover more. Travel better.</h1><p className="lead max-w-[46ch]">VOYAGE brings the magazine and the map into one place. You find somewhere worth going, then plan it properly without opening nine tabs.</p></section>
    <Photo id="skye" sizes="100vw" max={3840} priority className="h-[60svh] w-full" />
    <section className="wrap grid gap-x-16 gap-y-12 py-16 md:grid-cols-3 md:py-24">{[["A small list", "We cover 24 destinations rather than thousands. Each has a season, a price and an argument for going."], ["Real places", "Every hotel, walk and dish here exists. When we estimate something, such as a price, we say that it is an estimate."], ["Your plans are yours", "The planner works without an account. Trips stay in your browser unless you choose to sign in."]].map(([t, x]) => <div key={t} className="border-t border-ink pt-5"><h2 className="t-h3">{t}</h2><p className="mt-3">{x}</p></div>)}</section>
    <section className="bg-sand"><div className="wrap flex flex-wrap items-center justify-between gap-6 py-14"><h2 className="t-h2 max-w-[22ch]">How do we choose where to send you?</h2><Link href="/philosophy/" className="btn btn-solid">Read our philosophy</Link></div></section></>;
}
