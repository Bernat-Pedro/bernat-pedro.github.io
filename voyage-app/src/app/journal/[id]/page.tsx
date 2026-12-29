import Link from "next/link";
import { articleById, articles, readingTime, relatedArticles } from "@/data/journal";
import { destById } from "@/data/destinations";
import { photos } from "@/data/photos";
import { Photo } from "@/components/Photo";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ShareButton } from "@/components/actions";
import { ArticleCard, DestCard } from "@/components/cards";
import { meta } from "@/lib/meta";
import { fmtDay } from "@/lib/util";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => articles.map((a) => ({ id: a.id }));
export async function generateMetadata({ params }: P) { const a = articleById[(await params).id]; return meta(a.title, a.standfirst, `/journal/${a.id}/`, a.photo, "article"); }
export default async function Page({ params }: P) {
  const a = articleById[(await params).id];
  return (
    <ReadingProgress>
      <article>
        <header className="wrap pb-10 pt-12 text-center md:pt-20"><p className="text-mute-deep"><Link className="link" href="/journal/">Journal</Link>, {a.kind.toLowerCase()}</p><h1 className="t-h1 mx-auto mt-4 max-w-[16ch]">{a.title}</h1><p className="lead mx-auto mt-6 max-w-[46ch]">{a.standfirst}</p><p className="mt-6 text-[.94rem] text-mute-deep">By the VOYAGE desk. {fmtDay(a.date, { day: "numeric", month: "long", year: "numeric" })}. {readingTime(a)} minute read.</p></header>
        <Photo id={a.photo} sizes="100vw" max={3840} priority className="h-[52svh] w-full md:h-[78svh]" />
        <div className="mx-auto max-w-[43rem] px-5 py-14 md:py-20">
          {a.body.map((b, i) => (
            <div key={i}>
              {b.h && <h2 className="mb-4 mt-12 text-[2.1rem]">{b.h}</h2>}
              {b.p && <p className={i === 0 ? "serif text-[clamp(1.6rem,2.6vw,2rem)] leading-[1.28]" : "mt-5 text-[1.13rem] leading-[1.72]"}>{b.p}</p>}
              {b.quote && <blockquote className="serif my-12 border-y border-gold py-8 text-center text-[clamp(1.9rem,3.4vw,2.6rem)] leading-tight">{b.quote}</blockquote>}
              {b.list && <ul className="mt-6 divide-y divide-line border-y border-line text-[1.08rem]">{b.list.map((l) => <li key={l} className="py-3.5">{l}</li>)}</ul>}
              {b.photo && <figure className="my-12 lg:-mx-24"><Photo id={b.photo} sizes="(min-width:768px) 60rem, 92vw" className="aspect-[3/2] w-full" /><figcaption className="mt-3 text-[.94rem] text-mute-deep">{photos[b.photo].alt}. Photo: {photos[b.photo].by}</figcaption></figure>}
            </div>
          ))}
          <footer className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-6"><p className="max-w-[40ch]"><strong>The VOYAGE desk</strong> writes and edits every guide on this site. <Link className="link" href="/philosophy/">How we choose places</Link></p><ShareButton title={a.title} /></footer>
        </div>
      </article>
      <section className="bg-white py-16 md:py-24"><div className="wrap"><h2 className="t-h2 mb-10">In this story</h2><div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{a.dests.map((d) => <DestCard key={d} d={destById[d]} ratio="aspect-[4/3]" />)}</div></div></section>
      <section className="wrap py-16 md:py-24"><h2 className="t-h2 mb-10">Keep reading</h2><div className="grid gap-x-8 gap-y-14 md:grid-cols-3">{relatedArticles(a.id, a.dests).slice(0, 3).map((x) => <ArticleCard key={x.id} a={x} />)}</div></section>
    </ReadingProgress>
  );
}
