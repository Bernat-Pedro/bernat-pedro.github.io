"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cx } from "@/lib/util";

export function Dialog({ open, onClose, title, children, wide, plain }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; plain?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    if (!open) return;
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={cx("m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto bg-ivory p-0 text-ink backdrop:bg-ink/60", wide ? "max-w-3xl" : "max-w-lg")}>
      {open && (
        <div className="p-6 sm:p-8">
          <div className={cx("flex items-start justify-between gap-4", plain ? "" : "mb-5")}>
            <h2 className={cx("t-h3", plain && "sr-only")}>{title}</h2>
            <button type="button" className="icon-btn -mr-2 -mt-2 ml-auto" onClick={onClose} aria-label="Close"><X size={20} /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="label">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1.5 block text-sm font-medium text-alert">{error}</span> : hint && <span className="mt-1.5 block text-sm text-mute-deep">{hint}</span>}
    </label>
  );
}
export function Note({ children, title }: { children: ReactNode; title?: string }) {
  return <div className="border-l-2 border-gold bg-white px-5 py-4 text-[.96rem]">{title && <strong className="block font-semibold">{title}</strong>}{children}</div>;
}
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="border border-line bg-white px-6 py-14 text-center"><h3 className="t-h3">{title}</h3>{children && <p className="mx-auto mt-3 max-w-md text-mute-deep">{children}</p>}{action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}</div>;
}
export function PageHead({ title, children, aside }: { title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="wrap grid gap-8 pb-10 pt-12 md:pt-16 lg:grid-cols-[1fr_auto] lg:items-end">
      <div><h1 className="t-h1 max-w-[16ch]">{title}</h1>{children && <p className="lead mt-5 max-w-[58ch] text-mute-deep">{children}</p>}</div>
      {aside && <div className="flex flex-wrap gap-3">{aside}</div>}
    </div>
  );
}
/** Scroll container that works by swipe, wheel, arrow keys and buttons. */
export function Rail({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (n: number) => { const el = ref.current; el?.scrollBy({ left: n * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  return (
    <div>
      <div ref={ref} className="scroller pb-5" role="region" aria-label={label} tabIndex={0} onKeyDown={(e) => { if (e.target !== ref.current) return; if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}>{children}</div>
      <div className="mt-2 flex gap-2">
        <button type="button" className="btn btn-line btn-sm" onClick={() => go(-1)}>Previous</button>
        <button type="button" className="btn btn-line btn-sm" onClick={() => go(1)}>Next</button>
      </div>
    </div>
  );
}
