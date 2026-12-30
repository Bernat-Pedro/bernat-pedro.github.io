"use client";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { Search as Icon, X } from "lucide-react";
import { useAirports } from "@/lib/data";
import { search, type Hit } from "@/lib/search";
import { cx, readStore, writeStore } from "@/lib/util";

/** The search box with its result list. Used in the dialog and on the home page. */
export function SearchBox({ autoFocus, onDone, inline }: { autoFocus?: boolean; onDone?: () => void; inline?: boolean }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState(!inline), [i, setI] = useState(0), [recent, setRecent] = useState<Hit[]>([]);
  const dq = useDeferredValue(q), ap = useAirports(open), id = useId(), input = useRef<HTMLInputElement>(null), list = useRef<HTMLUListElement>(null), router = useRouter();
  useEffect(() => { setRecent(readStore<Hit[]>("recent", [])); if (autoFocus) input.current?.focus(); }, [autoFocus]);
  const typed = dq.trim().length > 1, hits = useMemo(() => (typed ? search(dq, ap.state === "ok" ? ap.data : []) : recent), [dq, typed, recent, ap]);
  useEffect(() => setI(0), [dq]);
  useEffect(() => { list.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" }); }, [i]);
  const go = (h: Hit) => { const r = [h, ...recent.filter((x) => x.href !== h.href)].slice(0, 6); setRecent(r); writeStore("recent", r); setOpen(!inline); router.push(h.href); onDone?.(); };
  const show = open && (hits.length > 0 || typed);
  return (
    <div className="relative" onBlur={(e) => { if (inline && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="flex items-center gap-3 rounded-[3px] border border-line-strong bg-navy px-4 focus-within:border-blue">
        <Icon size={20} className="shrink-0 text-mute" aria-hidden="true" />
        <input ref={input} className="h-14 min-w-0 flex-1 bg-transparent text-lg text-ice outline-none placeholder:text-mute" placeholder="Airport, aircraft or flight" value={q} role="combobox" aria-label="Search AERON" aria-expanded={show} aria-controls={id} aria-autocomplete="list" aria-activedescendant={show && hits[i] ? `${id}-${i}` : undefined} autoComplete="off" spellCheck={false}
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(hits.length - 1, x + 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); } else if (e.key === "Enter" && hits[i]) { e.preventDefault(); go(hits[i]); } else if (e.key === "Escape" && inline) setOpen(false); }} />
        {q && <button className="icon-btn -mr-2" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }}><X size={18} /></button>}
      </div>
      {show && <div className={cx("mt-2 rounded-[3px] border border-line-strong bg-navy", inline && "absolute inset-x-0 top-full z-30")}>
        {!typed && <div className="flex justify-between px-4 pt-3 text-sm text-mute"><span>Recent</span><button className="link" onClick={() => { setRecent([]); writeStore("recent", []); }}>Clear</button></div>}
        <ul ref={list} id={id} role="listbox" aria-label="Results" className="max-h-[min(26rem,55vh)] overflow-y-auto py-2">
          {hits.map((h, n) => <li key={h.href} id={`${id}-${n}`} data-i={n} role="option" aria-selected={n === i} className={cx("flex cursor-pointer items-center gap-4 px-4 py-2.5", n === i && "bg-surface")} onMouseMove={() => setI(n)} onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)}>
            <span className="min-w-0 flex-1"><span className="block truncate">{h.title}</span><span className="block truncate text-sm text-mute">{h.sub}</span></span>{h.code && <span className="code text-mute">{h.code}</span>}<span className="hidden w-24 text-right text-sm text-mute sm:block">{h.kind}</span></li>)}
        </ul>
        {typed && !hits.length && ap.state !== "loading" && <p className="px-4 pb-4 text-mute">Nothing matches “{dq.trim()}”. Try a city, a three-letter code such as BCN, or a flight such as VY1201.</p>}
        {typed && ap.state === "loading" && <p className="px-4 pb-3 text-sm text-mute" role="status">Loading airports</p>}
        {ap.state === "error" && <p className="px-4 pb-3 text-sm text-warn" role="alert">Airports could not be loaded, so only aircraft and airlines are searched. <button className="link" onClick={ap.retry}>Try again</button></p>}
      </div>}
    </div>
  );
}
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label="Search" className="mx-auto mt-[9vh] w-[min(44rem,calc(100vw-1.5rem))] bg-transparent text-ice backdrop:bg-midnight/80"><SearchBox autoFocus onDone={onClose} /></dialog>;
}
