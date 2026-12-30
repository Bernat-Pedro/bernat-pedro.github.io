"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search as SearchIcon, X } from "lucide-react";
import { cx } from "@/lib/util";
import { Mark, Wordmark } from "./Logo";
import { SearchDialog } from "./Search";
import { UnitsProvider, UnitSwitch } from "./ui";

const NAV = [["/", "Overview"], ["/tracker/", "Flight tracker"], ["/aircraft/", "Aircraft"], ["/airports/", "Airports"], ["/airlines/", "Airlines"]] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/", [menu, setMenu] = useState(false), [find, setFind] = useState(false), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { setMenu(false); setFind(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input,textarea,select,[contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setFind(true); }
      if (e.key === "Escape") setMenu((m) => { if (m) btn.current?.focus(); return false; });
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  const on = (h: string) => (h === "/" ? path === "/" : path.startsWith(h.slice(0, -1))), tracker = path.replace(/\/$/, "") === "/tracker";
  return (
    <UnitsProvider>
      <a href="#main" className="fixed left-3 top-3 z-50 -translate-y-20 bg-blue px-4 py-2 text-midnight focus:translate-y-0">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-midnight">
        <div className="wrap flex h-16 items-center gap-8">
          <Link href="/" className="shrink-0" aria-label="AERON home"><Wordmark className="h-[1.6rem] w-auto" /></Link>
          <nav aria-label="Main" className="hidden flex-1 gap-1 nav:flex">{NAV.map(([h, t]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className={cx("relative px-3 py-5 text-[.95rem]", on(h) ? "text-white after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-blue" : "text-mute hover:text-white")}>{t}</Link>)}</nav>
          <div className="ml-auto flex items-center gap-2">
            <button className="hidden h-10 w-60 items-center gap-2.5 rounded-[3px] border border-line-strong px-3 text-left text-[.95rem] text-mute hover:border-mute md:flex" onClick={() => setFind(true)}><SearchIcon size={17} aria-hidden="true" /><span className="flex-1">Search AERON</span><kbd className="code text-xs">/</kbd></button>
            <button className="icon-btn md:hidden" onClick={() => setFind(true)} aria-label="Search"><SearchIcon size={21} /></button>
            <span className="hidden sm:block"><UnitSwitch /></span>
            <button ref={btn} className="icon-btn nav:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu" aria-label={menu ? "Close menu" : "Open menu"}>{menu ? <X size={23} /> : <Menu size={23} />}</button>
          </div>
        </div>
        {menu && <nav id="menu" aria-label="Main" className="absolute inset-x-0 top-full border-b border-line bg-midnight nav:hidden"><div className="wrap py-3">{NAV.map(([h, t]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className={cx("block border-b border-line py-3.5 text-xl", on(h) ? "text-blue" : "text-ice")} onClick={() => setMenu(false)}>{t}</Link>)}<div className="py-4 sm:hidden"><UnitSwitch /></div></div></nav>}
      </header>
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      {!tracker && <footer className="border-t border-line bg-midnight">
        <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div><Mark className="h-9 w-9" /><p className="mt-4 text-lg">See the world in flight.</p><p className="mt-2 max-w-xs text-mute">AERON is for exploring and learning. Never use it for navigation or flight planning.</p></div>
          {([["Explore", NAV.slice(1)], ["Compare", [["/aircraft/compare/", "Compare aircraft"], ["/airports/compare/", "Compare airports"]]], ["AERON", [["/about/", "About"], ["/methodology/", "Methodology"], ["/sources/", "Sources and credits"], ["/privacy/", "Privacy"], ["/terms/", "Terms"]]]] as [string, readonly (readonly [string, string])[]][]).map(([t, l]) => <nav key={t} aria-label={t}><h2 className="text-base">{t}</h2><ul className="mt-3 space-y-2">{l.map(([h, x]) => <li key={h}><Link href={h} className="text-mute hover:text-white">{x}</Link></li>)}</ul></nav>)}
        </div>
      </footer>}
      {find && <SearchDialog onClose={() => setFind(false)} />}
    </UnitsProvider>
  );
}
