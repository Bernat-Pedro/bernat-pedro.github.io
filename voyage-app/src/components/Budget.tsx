"use client";
import { useState } from "react";
import { CATS, editProfile, editTrip, totals, useStore, type Cat, type Trip } from "@/lib/store";
import { money, useRates } from "@/lib/live";
import { cx } from "@/lib/util";

function Amount({ value, onChange, label, className }: { value: number; onChange: (n: number) => void; label: string; className?: string }) {
  const [text, setText] = useState<string | null>(null);
  return <span className={cx("relative block", className)}><span aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-mute-deep">€</span><input inputMode="decimal" aria-label={label} className="field !pl-7 text-right tabular-nums" value={text ?? (value ? String(value) : "")} placeholder="0" onFocus={(e) => e.target.select()} onChange={(e) => { const v = e.target.value.replace(",", ".").replace(/[^\d.]/g, ""); setText(v); onChange(Math.min(9999999, Math.max(0, parseFloat(v) || 0))); }} onBlur={() => setText(null)} /></span>;
}
export function useMoney() {
  const { profile } = useStore(), r = useRates(), want = profile.currency;
  const rate = want === "EUR" ? 1 : r.state === "ok" ? r.data.rates[want] : undefined;
  return { cur: rate ? want : "EUR", fmt: (n: number) => (rate ? money(n * rate, want) : money(n)), rates: r };
}
export function CurrencyPicker() {
  const { profile } = useStore(), { rates } = useMoney();
  const list = rates.state === "ok" ? ["EUR", ...Object.keys(rates.data.rates).sort()] : ["EUR"];
  return <div><label className="flex items-center gap-2"><span className="text-mute-deep">Show totals in</span><select className="field !w-auto" value={list.includes(profile.currency) ? profile.currency : "EUR"} onChange={(e) => editProfile({ currency: e.target.value })}>{list.map((c) => <option key={c}>{c}</option>)}</select></label>
    <p className="mt-1.5 text-sm text-mute-deep">{rates.state === "ok" ? <>Reference rates of {rates.data.date}, from <a className="link" href="https://frankfurter.dev/">Frankfurter</a></> : rates.state === "error" ? "Exchange rates could not be loaded, so totals stay in euros." : "Loading exchange rates"}</p></div>;
}
export function BudgetStats({ t, small }: { t: Trip; small?: boolean }) {
  const s = totals(t), { fmt } = useMoney(), over = t.limit > 0 && s.act > t.limit, tight = t.limit > 0 && !over && s.est > t.limit;
  const cells: [string, string, string?][] = [["Estimated total", fmt(s.est)], ["Actual spending", fmt(s.act)], t.limit > 0 ? [over ? "Over budget by" : "Remaining budget", fmt(Math.abs(s.left)), over ? "text-alert" : ""] : ["Remaining budget", "Set a budget"], ["Daily average", fmt(s.daily)]];
  return <div><dl className={cx("grid grid-cols-2 gap-x-6 gap-y-5", !small && "lg:grid-cols-4")}>{cells.map(([k, v, c]) => <div key={k}><dt className="text-[.94rem] text-mute-deep">{k}</dt><dd className={cx("serif leading-tight", small ? "text-[1.55rem]" : "text-[clamp(1.7rem,3vw,2.5rem)]", c)}>{v}</dd></div>)}</dl>
    {tight && <p className="mt-4 font-medium text-alert">The plan is {fmt(s.est - t.limit)} above your budget of {fmt(t.limit)}.</p>}</div>;
}
export function BudgetEditor({ t }: { t: Trip }) {
  const s = totals(t), { fmt } = useMoney(), max = Math.max(1, ...s.rows.flatMap((r) => [r.est, r.act]));
  const line = (k: Cat, f: "est" | "act", n: number) => editTrip(t.id, (x) => ({ ...x, lines: { ...x.lines, [k]: { ...x.lines[k], [f]: n } } }));
  return (
    <div>
      <div className="border-y border-ink py-7"><BudgetStats t={t} /></div>
      <div className="flex flex-wrap items-start justify-between gap-6 py-7"><label className="w-56"><span className="label">Total budget for this trip</span><Amount label="Total budget in euros" value={t.limit} onChange={(n) => editTrip(t.id, (x) => ({ ...x, limit: n }))} /></label><CurrencyPicker /></div>
      <div className="bg-white p-5 md:p-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3"><h2 className="t-h3">By category</h2><p className="flex gap-5 text-[.94rem]"><span className="flex items-center gap-2"><span className="size-3 bg-ocean" />Estimated</span><span className="flex items-center gap-2"><span className="size-3 bg-gold" />Actual</span></p></div>
        <div className="hidden gap-4 pb-2 text-[.94rem] text-mute-deep md:grid md:grid-cols-[11rem_1fr_9rem_9rem]"><span>Category</span><span /><span className="text-right">Estimate, €</span><span className="text-right">Spent, €</span></div>
        <ul>{s.rows.map((r) => (
          <li key={r.key} className="grid grid-cols-2 items-center gap-x-4 gap-y-2 border-t border-line py-4 md:grid-cols-[11rem_1fr_9rem_9rem]">
            <div className="col-span-2 md:col-span-1"><strong className="font-medium">{CATS[r.key]}</strong>{r.plan > 0 && <span className="block text-sm text-mute-deep">{fmt(r.plan)} from the itinerary</span>}</div>
            <div className="col-span-2 space-y-[3px] md:col-span-1" title={`${CATS[r.key]}: ${fmt(r.est)} estimated, ${fmt(r.act)} spent`} role="img" aria-label={`${fmt(r.est)} estimated, ${fmt(r.act)} spent`}>
              <div className="flex items-center gap-2"><span className="h-[12px] rounded-r-[4px] bg-ocean transition-[width]" style={{ width: `${(r.est / max) * 76}%` }} />{r.est > 0 && <span className="text-sm tabular-nums">{fmt(r.est)}</span>}</div>
              <div className="flex items-center gap-2"><span className="h-[12px] rounded-r-[4px] bg-gold transition-[width]" style={{ width: `${(r.act / max) * 76}%` }} />{r.act > 0 && <span className="text-sm tabular-nums">{fmt(r.act)}</span>}</div>
            </div>
            <div><span className="mb-1 block text-sm text-mute-deep md:hidden">Estimate</span><Amount label={`${CATS[r.key]}, extra estimate in euros`} value={t.lines[r.key].est} onChange={(n) => line(r.key, "est", n)} /></div>
            <div><span className="mb-1 block text-sm text-mute-deep md:hidden">Spent</span><Amount label={`${CATS[r.key]}, spent in euros`} value={t.lines[r.key].act} onChange={(n) => line(r.key, "act", n)} /></div>
          </li>))}</ul>
        <p className="mt-4 text-sm text-mute-deep">Costs from your itinerary are counted automatically. Enter only what is not in the plan yet, such as flights, meals and shopping. Amounts are typed in euros.</p>
      </div>
    </div>
  );
}
