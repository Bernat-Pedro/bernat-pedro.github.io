"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { Menu, Search, User, X } from "lucide-react";
import { NAV, NAV_MORE, SITE, SOCIAL } from "@/data/site";
import { destinations, destById, MONTHS } from "@/data/destinations";
import { stays } from "@/data/stays";
import { experiences } from "@/data/experiences";
import { collections } from "@/data/collections";
import { articles } from "@/data/journal";
import type { PhotoId } from "@/data/photos";
import { cx, has } from "@/lib/util";
import { hush, useStore, useToast, useUser } from "@/lib/store";
import { startSync } from "@/lib/sync";
import { Photo } from "./Photo";
import { Newsletter } from "./Newsletter";

export function Logo({ className }: { className?: string }) {
  return <span className={cx("serif text-[1.75rem] font-medium leading-none tracking-[.16em]", className)}>VOYAGE</span>;
}

type Hit = { key: string; title: string; sub: string; href: string; photo: PhotoId; text: string };
const INDEX: Hit[] = [
  ...destinations.map((d) => ({ key: `d${d.id}`, title: d.name, sub: d.country, href: `/explore/${d.id}/`, photo: d.photo, text: `${d.name} ${d.region} ${d.country} ${d.continent}` })),
  ...stays.map((s) => ({ key: `s${s.id}`, title: s.name, sub: `Stay in ${destById[s.dest].name}`, href: `/stays/${s.id}/`, photo: s.photo, text: `${s.name} ${s.place} ${s.type} ${destById[s.dest].name} ${destById[s.dest].country}` })),
  ...experiences.map((e) => ({ key: `e${e.id}`, title: e.title, sub: `Experience in ${destById[e.dest].name}`, href: `/experiences/?at=${e.id}#${e.id}`, photo: e.photo, text: `${e.title} ${e.place} ${e.cats.join(" ")} ${destById[e.dest].name} ${destById[e.dest].country}` })),
  ...collections.map((c) => ({ key: `c${c.id}`, title: c.title, sub: "Collection", href: `/collections/${c.id}/`, photo: c.photo, text: c.title })),
  ...articles.map((a) => ({ key: `a${a.id}`, title: a.title, sub: "Journal", href: `/journal/${a.id}/`, photo: a.photo, text: `${a.title} ${a.standfirst}` })),
];

function SearchPanel({ open, close }: { open: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const router = useRouter();
  useEffect(() => { const d = ref.current; if (open && !d?.open) { setQ(""); d?.showModal(); } if (!open && d?.open) d.close(); }, [open]);
  const hits = useMemo(() => (q.trim() ? INDEX.filter((h) => has(h.text, q)).slice(0, 9) : INDEX.slice(0, 6)), [q]);
  return (
    <dialog ref={ref} aria-label="Search VOYAGE" onClose={close} onClick={(e) => { if (e.target === ref.current) close(); }} className="m-0 max-h-dvh w-full max-w-none overflow-y-auto bg-ivory p-0 text-ink backdrop:bg-ink/60">
      {open && <div className="wrap py-6 md:py-10">
        <form className="flex items-center gap-3 border-b border-ink pb-3" onSubmit={(e) => { e.preventDefault(); if (hits[0] && q.trim()) { close(); router.push(hits[0].href); } }}>
          <Search size={24} strokeWidth={1.4} aria-hidden />
          <input autoFocus aria-label="Search destinations, stays, experiences and stories" placeholder="Where would you like to go?" className="serif w-full bg-transparent text-[clamp(1.5rem,4vw,2.6rem)] outline-none placeholder:text-mute" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" className="icon-btn" aria-label="Close search" onClick={close}><X /></button>
        </form>
        <p className="my-4 text-mute-deep" role="status">{q.trim() ? (hits.length ? `${hits.length === 9 ? "Top 9 results" : `${hits.length} ${hits.length === 1 ? "result" : "results"}`}` : `Nothing matches “${q}”. Try a country, a city or a word such as “beach”.`) : "A few places to start"}</p>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {hits.map((h) => <li key={h.key} className="border-b border-line"><Link href={h.href} onClick={close} className="flex items-center gap-4 py-3 hover:text-ocean-deep"><Photo id={h.photo} sizes="72px" decorative max={330} className="h-14 w-[72px] shrink-0" /><span className="min-w-0"><span className="serif block text-[1.3rem] leading-tight">{h.title}</span><span className="text-sm text-mute-deep">{h.sub}</span></span></Link></li>)}
        </ul>
      </div>}
    </dialog>
  );
}

function MonthBar() {
  const [m, setM] = useState(0);
  useEffect(() => setM(new Date().getMonth() + 1), []);
  const picks = useMemo(() => destinations.filter((d) => d.months.includes(m)).slice(-3).reverse(), [m]);
  return (
    <aside aria-label="In season now" className="on-dark bg-ink text-[.92rem] text-white">
      <p className="wrap flex min-h-10 items-center justify-center py-2 text-center">
        <Link href={m ? `/explore/?month=${m}` : "/explore/"} className="hover:underline">{m ? <>{MONTHS[m - 1]} is a good time for {picks[0].name}<span className="hidden sm:inline">, {picks[1].name} and {picks[2].name}</span>. <span className="underline decoration-gold underline-offset-4">See them all</span></> : "See where to go this month"}</Link>
      </p>
    </aside>
  );
}

function Header() {
  const path = usePathname();
  const [menu, setMenu] = useState(false), [search, setSearch] = useState(false);
  const user = useUser(), { profile } = useStore();
  useEffect(() => { setMenu(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } if (e.key === "Escape") setMenu(false); };
    const s = () => setSearch(true);
    addEventListener("keydown", k); addEventListener("voyage:search", s);
    return () => { removeEventListener("keydown", k); removeEventListener("voyage:search", s); };
  }, []);
  useEffect(() => { document.documentElement.style.overflow = menu ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [menu]);
  const here = (h: string) => path.startsWith(h.slice(0, -1));
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-white focus:p-3">Skip to content</a>
      <MonthBar />
      <header className="sticky top-0 z-50 border-b border-line bg-ivory">
        <div className="wrap flex h-[4.5rem] items-center gap-6">
          <Link href="/" aria-label="VOYAGE home" className="py-2"><Logo /></Link>
          <nav aria-label="Main" className="ml-auto hidden nav:block">
            <ul className="flex items-center gap-7">{NAV.map(([t, h]) => <li key={h}><Link href={h} aria-current={here(h) ? "page" : undefined} className={cx("border-b py-2 transition-colors hover:border-gold", here(h) ? "border-gold" : "border-transparent")}>{t}</Link></li>)}</ul>
          </nav>
          <div className="ml-auto flex items-center gap-1 nav:ml-2">
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearch(true)}><Search size={20} strokeWidth={1.6} /></button>
            <Link href="/account/" className="icon-btn hidden sm:inline-grid" aria-label={user ? `Your account, ${profile.name || user.email}` : "Your profile"}>{profile.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={profile.avatar} alt="" className="size-7 rounded-full object-cover" /> : <User size={20} strokeWidth={1.6} />}</Link>
            <Link href="/planner/?new=1" className="btn btn-solid btn-sm ml-2 hidden sm:inline-flex">Plan a trip</Link>
            <button type="button" className="icon-btn -mr-2 nav:hidden" aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menu && (
          <div id="mobile-menu" className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-ivory nav:hidden">
            <nav aria-label="Main" className="wrap flex min-h-full flex-col pb-28 pt-6">
              <ul>{NAV.map(([t, h]) => <li key={h}><Link href={h} aria-current={here(h) ? "page" : undefined} onClick={() => setMenu(false)} className="serif block border-b border-line py-3 text-[2.1rem] leading-tight">{t}</Link></li>)}</ul>
              <ul className="mt-5 grid grid-cols-2">{[...NAV_MORE, ["Your profile", "/account/"] as const].map(([t, h]) => <li key={h}><Link href={h} onClick={() => setMenu(false)} className="block py-3">{t}</Link></li>)}</ul>
              <Link href="/planner/?new=1" onClick={() => setMenu(false)} className="btn btn-solid mt-6">Plan a trip</Link>
            </nav>
          </div>
        )}
      </header>
      <SearchPanel open={search} close={() => setSearch(false)} />
    </>
  );
}

function Footer() {
  const cols: [string, readonly (readonly [string, string])[]][] = [
    ["Discover", [NAV[0], NAV_MORE[0], NAV_MORE[1], NAV[1], NAV[2]]],
    ["Plan", [NAV[4], NAV_MORE[2], NAV[3], ["Your profile", "/account/"]]],
    ["VOYAGE", [NAV[5], ["About", "/about/"], ["Our philosophy", "/philosophy/"], ["Contact", "/contact/"]]],
  ];
  return (
    <footer className="on-dark bg-ink text-white">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr] lg:py-20">
        <div>
          <Logo className="text-[2.4rem]" />
          <p className="serif mt-4 text-[1.5rem]">{SITE.tagline}</p>
          <div className="mt-8 max-w-md"><p className="mb-3">One letter a month: a place, a season and a good meal.</p><Newsletter dark /></div>
          {SOCIAL.length > 0 && <ul className="mt-6 flex flex-wrap gap-5">{SOCIAL.map(([t, h]) => <li key={h}><a className="link" href={h} rel="me noopener" target="_blank">{t}</a></li>)}</ul>}
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:justify-self-end lg:gap-20">
          {cols.map(([t, l]) => <div key={t}><h2 className="mb-3 text-[1.35rem]">{t}</h2><ul>{l.map(([n, h]) => <li key={h}><Link href={h} className="inline-block py-1.5 text-white/85 hover:text-white hover:underline">{n}</Link></li>)}</ul></div>)}
        </nav>
      </div>
      <div className="border-t border-white/20"><div className="wrap flex flex-wrap gap-x-7 gap-y-2 py-6 text-[.92rem] text-white/80"><span className="mr-auto">© 2026 VOYAGE. Prices and seasons are estimates.</span>{[["Privacy", "/privacy/"], ["Terms", "/terms/"], ["Photo credits", "/credits/"]].map(([t, h]) => <Link key={h} href={h} className="hover:underline">{t}</Link>)}</div></div>
    </footer>
  );
}

function Toaster() {
  const t = useToast();
  useEffect(() => { if (!t) return; const id = setTimeout(hush, 6500); return () => clearTimeout(id); }, [t]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4">
      <AnimatePresence>{t && <motion.div key={t.n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="on-dark pointer-events-auto flex items-center gap-4 bg-ink py-2 pl-5 pr-2 text-white"><span>{t.text}</span>{t.href && <Link className="link shrink-0" href={t.href} onClick={hush}>{t.label}</Link>}<button type="button" className="icon-btn" aria-label="Dismiss" onClick={hush}><X size={18} /></button></motion.div>}</AnimatePresence>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => { void startSync(() => router.push("/account/?reset=1")).catch(() => undefined); }, [router]);
  return <MotionConfig reducedMotion="user"><Header /><main id="main" tabIndex={-1} className="outline-none">{children}</main><Footer /><Toaster /></MotionConfig>;
}
