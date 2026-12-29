"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { destById, destinations, MONTHS } from "@/data/destinations";
import { photos, type PhotoId } from "@/data/photos";
import type { ItemRef } from "@/data/collections";
import { addToTrip, addTrip, editTrip, itemTotal, newTrip, removeTrip, say, set, setDates, totals, tripDays, useReady, useStore, type ItemKind, type Trip, type TripItem } from "@/lib/store";
import { addDays, arc, cx, distanceKm, fmtDay, fmtRange, monthsText, parseDay, resolve, toDay, uid, validDay } from "@/lib/util";
import { BudgetStats, useMoney } from "./Budget";
import { LazyMap } from "./LazyMap";
import type { Point } from "./MapView";
import { PlacePicker } from "./MyCollections";
import { Photo } from "./Photo";
import { Dialog, Empty, Field, Note, PageHead } from "./ui";
import { OnQuery } from "./Query";

const KINDS: Record<Exclude<ItemKind, "dest">, string> = { stay: "Stay", exp: "Experience", activity: "Activity", transport: "Transport", note: "Note" };

function sample(): Trip {
  const y = new Date().getFullYear() + (new Date().getMonth() >= 10 ? 1 : 0), start = `${y}-11-14`;
  const it = (day: number, kind: ItemKind, title: string, o: Partial<TripItem> = {}): TripItem => ({ id: uid(), day, kind, title, time: "", note: "", cost: 0, nights: 1, ...o });
  return newTrip({ name: "Kyoto in November (sample)", dests: ["kyoto"], start, end: addDays(start, 4), cover: "kyoto", limit: 5500, notes: "Maples usually peak in the second half of the month.\nReserve the Tenryu-ji garden for the first entry.", items: [
    it(1, "transport", "Train from Kansai Airport to Kyoto", { time: "14:10", cost: 22, note: "About 80 minutes. Sit on the left." }), it(1, "stay", "Hiiragiya", { ref: "stay:hiiragiya", cost: 950, nights: 2 }), it(1, "exp", "Fushimi Inari after dark", { ref: "exp:inari-night", time: "20:00" }),
    it(2, "exp", "Arashiyama before breakfast", { ref: "exp:arashiyama", time: "06:45", cost: 6 }), it(2, "activity", "Lunch by the Katsura river", { time: "13:00", cost: 25 }),
    it(3, "activity", "Kiyomizu-dera as it opens", { time: "06:00", cost: 4 }), it(3, "activity", "Nishiki Market", { time: "15:00", cost: 20 }), it(4, "note", "Free day. Leave it empty."), it(5, "transport", "Train to Kansai Airport", { time: "09:30", cost: 22 }), it(0, "activity", "Ryoan-ji rock garden", { cost: 4 })] });
}

function DestPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return <div><select aria-label="Add a destination" className="field" value="" onChange={(e) => { if (e.target.value) onChange([...value, e.target.value]); }}><option value="">{value.length ? "Add another destination" : "Choose a destination"}</option>{[...destinations].filter((d) => !value.includes(d.id)).sort((a, b) => a.name.localeCompare(b.name)).map((d) => <option key={d.id} value={d.id}>{d.name}, {d.country}</option>)}</select>
    {value.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">{value.map((d, i) => <li key={d} className="flex items-center border border-line bg-white pl-3">{value.length > 1 && `${i + 1}. `}{destById[d].name}{i > 0 && <button type="button" className="icon-btn !w-9" aria-label={`Move ${destById[d].name} earlier`} onClick={() => { const v = [...value]; [v[i - 1], v[i]] = [v[i], v[i - 1]]; onChange(v); }}><ArrowUp size={16} className="-rotate-90" /></button>}<button type="button" className="icon-btn !w-9" aria-label={`Remove ${destById[d].name}`} onClick={() => onChange(value.filter((x) => x !== d))}>×</button></li>)}</ul>}</div>;
}

function NewTrip({ open, onClose, onMade }: { open: boolean; onClose: () => void; onMade: (id: string) => void }) {
  const first = addDays(toDay(new Date()), 30);
  const [name, setName] = useState(""), [dests, setDests] = useState<string[]>([]), [start, setStart] = useState(first), [end, setEnd] = useState(addDays(first, 4)), [touched, setTouched] = useState(false), [err, setErr] = useState("");
  const pickDests = (v: string[]) => { setDests(v); if (!touched && v.length) setEnd(addDays(start, v.reduce((n, d) => n + destById[d].days[0], 0) - 1 + v.length - 1)); };
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dests.length) return setErr("Choose at least one destination.");
    if (!validDay(start) || !validDay(end)) return setErr("Choose a start and an end date.");
    if (end < start) return setErr("The end date is before the start date.");
    if (parseDay(end).getTime() - parseDay(start).getTime() > 90 * 864e5) return setErr("Trips can be up to 90 days long. Split longer journeys into several trips.");
    const t = newTrip({ name: name.trim() || dests.map((d) => destById[d].name).join(" and "), dests, start, end });
    addTrip(t); setName(""); setDests([]); setErr(""); setTouched(false); onMade(t.id);
  };
  return <Dialog open={open} onClose={onClose} title="Plan a new trip"><form noValidate onSubmit={go} className="grid gap-5">
    <div><span className="label">Where to?</span><DestPicker value={dests} onChange={pickDests} /></div>
    <Field label="Trip name" hint="Optional. We will use the destination if you leave it blank."><input className="field" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="From"><input type="date" className="field" value={start} onChange={(e) => { setStart(e.target.value); if (end < e.target.value) setEnd(e.target.value); }} /></Field><Field label="To"><input type="date" className="field" min={start} value={end} onChange={(e) => { setTouched(true); setEnd(e.target.value); }} /></Field></div>
    {dests.length > 0 && validDay(start) && <SeasonCheck dests={dests} start={start} end={end} />}
    {err && <p role="alert" className="font-medium text-alert">{err}</p>}<button className="btn btn-solid">Create trip</button></form></Dialog>;
}
function SeasonCheck({ dests, start, end }: { dests: string[]; start: string; end: string }) {
  if (!validDay(start) || !validDay(end)) return null;
  const ms = [...new Set([+start.slice(5, 7), +end.slice(5, 7)])], off = dests.filter((d) => destById[d] && !ms.some((m) => destById[d].months.includes(m)));
  return off.length ? <Note title="Outside the best season">{off.map((d) => <p key={d}>{destById[d].name} in {MONTHS[ms[0] - 1]}: highs of around {destById[d].highs[ms[0] - 1]}°C. We suggest {monthsText(destById[d].months)}.</p>)}</Note> : <p className="text-[.96rem]"><span aria-hidden className="mr-2 inline-block h-3.5 w-[3px] bg-gold align-[-1px]" />Your dates fall in a good season for {dests.length === 1 ? destById[dests[0]].name : "every stop"}.</p>;
}

function ItemForm({ t, item, day, onClose }: { t: Trip; item?: TripItem; day: number; onClose: () => void }) {
  const [v, setV] = useState<TripItem>(item ?? { id: uid(), day, kind: "activity", title: "", time: "", note: "", cost: 0, nights: 1 }), [cost, setCost] = useState(item?.cost ? String(item.cost) : ""), [err, setErr] = useState("");
  const put = (p: Partial<TripItem>) => setV({ ...v, ...p });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.title.trim()) return setErr("Give it a title.");
    const n = { ...v, title: v.title.trim(), cost: v.kind === "note" ? 0 : Math.max(0, parseFloat(cost.replace(",", ".")) || 0) };
    editTrip(t.id, (x) => ({ ...x, items: item ? x.items.map((i) => (i.id === n.id ? n : i)) : [...x.items, n] })); onClose();
  };
  return <form noValidate onSubmit={save} className="grid gap-4">
    {!v.ref && <Field label="Type"><select className="field" value={v.kind} onChange={(e) => put({ kind: e.target.value as ItemKind })}>{Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>}
    <Field label="Title" error={err}><input autoFocus={!item} className="field" maxLength={140} value={v.title} placeholder="Dinner with a view" onChange={(e) => put({ title: e.target.value })} /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Day"><select className="field" value={v.day} onChange={(e) => put({ day: +e.target.value })}><option value={0}>Not scheduled</option>{Array.from({ length: tripDays(t) }, (_, i) => <option key={i} value={i + 1}>Day {i + 1}, {fmtDay(addDays(t.start, i), { day: "numeric", month: "short" })}</option>)}</select></Field><Field label="Time"><input type="time" className="field" value={v.time} onChange={(e) => put({ time: e.target.value })} /></Field>
      {v.kind !== "note" && <Field label={v.kind === "stay" ? "Cost a night, €" : "Cost, €"}><input inputMode="decimal" className="field" value={cost} placeholder="0" onChange={(e) => setCost(e.target.value)} /></Field>}
      {v.kind === "stay" && <Field label="Nights"><input type="number" min={1} max={90} className="field" value={v.nights} onChange={(e) => put({ nights: Math.min(90, Math.max(1, +e.target.value || 1)) })} /></Field>}</div>
    <Field label="Notes"><textarea className="field" rows={3} maxLength={1000} value={v.note} placeholder="Booking reference, address, who to ask for" onChange={(e) => put({ note: e.target.value })} /></Field>
    <button className="btn btn-solid">{item ? "Save changes" : "Add to trip"}</button></form>;
}

function Editor({ t, onLeave }: { t: Trip; onLeave: () => void }) {
  const [form, setForm] = useState<{ item?: TripItem; day: number } | null>(null), [pick, setPick] = useState<number | null>(null), [setup, setSetup] = useState(false), [del, setDel] = useState(false), [on, setOn] = useState<string | null>(null), [over, setOver] = useState<string | null>(null);
  const drag = useRef<string | null>(null), { fmt } = useMoney(), { saves } = useStore();
  const n = tripDays(t), days = Array.from({ length: n }, (_, i) => i + 1);
  const move = (id: string, day: number, before?: string) => editTrip(t.id, (x) => {
    const it = x.items.find((i) => i.id === id); if (!it || before === id) return x;
    const rest = x.items.filter((i) => i.id !== id), at = before ? rest.findIndex((i) => i.id === before) : -1;
    return { ...x, items: at < 0 ? [...rest, { ...it, day }] : [...rest.slice(0, at), { ...it, day }, ...rest.slice(at)] };
  });
  const nudge = (it: TripItem, by: -1 | 1) => editTrip(t.id, (x) => { const same = x.items.filter((i) => i.day === it.day), k = same.findIndex((i) => i.id === it.id), other = same[k + by]; if (!other) return x; const a = [...x.items], p = a.findIndex((i) => i.id === it.id), q = a.findIndex((i) => i.id === other.id); [a[p], a[q]] = [a[q], a[p]]; return { ...x, items: a }; });
  const remove = (it: TripItem) => { const was = t.items; editTrip(t.id, (x) => ({ ...x, items: x.items.filter((i) => i.id !== it.id) })); setUndo({ was, title: it.title }); };
  const [undo, setUndo] = useState<{ was: TripItem[]; title: string } | null>(null);
  const points = useMemo<Point[]>(() => { const seen = new Set<string>(), out: Point[] = []; t.dests.forEach((d, i) => { const r = resolve(`dest:${d}`); if (r) out.push({ ref: r.ref, kind: "dest", lat: r.lat, lng: r.lng, title: r.title, label: String(i + 1) }); }); for (const i of t.items) if (i.ref && !seen.has(i.ref)) { seen.add(i.ref); const r = resolve(i.ref); if (r) out.push({ ref: r.ref, kind: r.kind, lat: r.lat, lng: r.lng, title: r.title, label: i.day ? undefined : "" }); } return out; }, [t.dests, t.items]);
  const stops = t.dests.map((d) => destById[d]).filter(Boolean), route = useMemo(() => stops.slice(1).map((b, i) => arc(stops[i], b)), [t.dests.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const km = stops.slice(1).reduce((s, b, i) => s + distanceKm(stops[i], b), 0), picked = on ? resolve(on) : null;
  const savedHere = saves.map((r) => resolve(r)!).filter((r) => r && r.kind !== "dest" && !t.items.some((i) => i.ref === r.ref) && (t.dests.includes(r.dest.id) || !t.dests.length));

  const Row = (it: TripItem, i: number, all: TripItem[]) => {
    const r = it.ref ? resolve(it.ref) : null;
    return (
      <li key={it.id} draggable onDragStart={(e) => { drag.current = it.id; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", it.title); }} onDragEnd={() => { drag.current = null; setOver(null); }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOver(it.id); }} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (drag.current) move(drag.current, it.day, it.id); setOver(null); }}
        className={cx("group flex gap-3 border-t bg-white p-3 sm:gap-4 sm:p-4", over === it.id ? "border-ocean shadow-[0_-2px_0_var(--color-ocean)]" : "border-line")}>
        <GripVertical size={18} aria-hidden className="mt-1 hidden shrink-0 cursor-grab text-mute md:block" />
        {r && <Photo id={r.photo} decorative max={330} sizes="80px" className="hidden h-16 w-20 shrink-0 sm:block" />}
        <div className="min-w-0 flex-1"><p className="flex flex-wrap items-baseline gap-x-3">{it.time && <span className="tabular-nums text-mute-deep">{it.time}</span>}<strong className="font-medium">{r ? <Link className="hover:underline" href={r.href}>{it.title}</Link> : it.title}</strong></p>
          <p className="text-[.92rem] text-mute-deep">{KINDS[it.kind as "note"]}{it.kind === "stay" && `, ${it.nights} ${it.nights === 1 ? "night" : "nights"}`}{it.cost > 0 && `, ${fmt(itemTotal(it))}`}</p>{it.note && <p className="mt-1 whitespace-pre-line text-[.96rem]">{it.note}</p>}
          <div className="no-print mt-1.5 flex flex-wrap items-center gap-x-1">
            <button type="button" className="icon-btn -ml-3" disabled={i === 0} aria-label={`Move ${it.title} up`} onClick={() => nudge(it, -1)}><ArrowUp size={16} /></button><button type="button" className="icon-btn" disabled={i === all.length - 1} aria-label={`Move ${it.title} down`} onClick={() => nudge(it, 1)}><ArrowDown size={16} /></button>
            <select aria-label={`Move ${it.title} to another day`} className="min-h-11 bg-transparent px-1 text-[.92rem]" value={it.day} onChange={(e) => move(it.id, +e.target.value)}><option value={0}>Not scheduled</option>{days.map((d) => <option key={d} value={d}>Day {d}</option>)}</select>
            <button type="button" className="icon-btn" aria-label={`Edit ${it.title}`} onClick={() => setForm({ item: it, day: it.day })}><Pencil size={16} /></button><button type="button" className="icon-btn" aria-label={`Remove ${it.title}`} onClick={() => remove(it)}><Trash2 size={16} /></button></div></div>
      </li>);
  };
  const Day = (d: number) => {
    const list = t.items.filter((i) => i.day === d), stay = d ? t.items.find((i) => i.kind === "stay" && i.day > 0 && i.day < d && d < i.day + i.nights) : null;
    return (
      <section key={d} id={`day-${d}`} className={cx("scroll-mt-28", over === `d${d}` && "outline-2 outline-offset-4 outline-ocean")} onDragOver={(e) => { e.preventDefault(); setOver(`d${d}`); }} onDrop={(e) => { e.preventDefault(); if (drag.current) move(drag.current, d); setOver(null); }}>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pb-3"><h3 className="t-h3">{d ? `Day ${d}` : "Not scheduled yet"}</h3><p className="text-mute-deep">{d ? fmtDay(addDays(t.start, d - 1), { weekday: "long", day: "numeric", month: "long" }) : "Drag these into a day, or use the day menu on each one."}</p></div>
        {stay && <p className="border-t border-line py-2.5 text-[.94rem] text-mute-deep">Staying at {stay.title}</p>}
        {list.length > 0 ? <ul className="border-b border-line">{list.map(Row)}</ul> : d > 0 && <p className="border border-dashed border-[#bdb8ac] px-4 py-5 text-mute-deep">Nothing planned. A free day is allowed.</p>}
        {d > 0 && <div className="no-print mt-3 flex flex-wrap gap-3"><button type="button" className="btn btn-line btn-sm" onClick={() => setPick(d)}><Plus size={16} aria-hidden />Add from VOYAGE</button><button type="button" className="btn btn-line btn-sm" onClick={() => setForm({ day: d })}><Plus size={16} aria-hidden />Add your own</button></div>}
      </section>);
  };
  return (
    <div className="pb-24">
      <section className="on-dark relative isolate flex min-h-[21rem] items-end overflow-hidden text-white md:min-h-[27rem]"><Photo id={photos[t.cover] ? t.cover : "lofoten"} sizes="100vw" priority className="absolute inset-0 -z-20 h-full w-full" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(32_35_33/.84),rgb(32_35_33/.3)_65%,rgb(32_35_33/.15))]" />
        <div className="wrap flex flex-wrap items-end justify-between gap-6 pb-9 pt-24"><div><Link href="/planner/" onClick={onLeave} className="link">All trips</Link><h1 className="t-h1 mt-3 max-w-[20ch] break-words">{t.name}</h1><p className="lead mt-3">{fmtRange(t.start, t.end)}, {n} {n === 1 ? "day" : "days"}{stops.length > 0 && `. ${stops.map((s) => s.name).join(", ")}`}</p></div>
          <div className="no-print flex flex-wrap gap-3"><button type="button" className="btn btn-light" onClick={() => setSetup(true)}>Edit trip</button><button type="button" className="btn btn-ghost" onClick={() => window.print()}>Print</button></div></div></section>
      <div className="wrap grid gap-12 pt-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <div className="min-w-0">
          {t.dests.length > 0 && <div className="mb-8"><SeasonCheck dests={t.dests} start={t.start} end={t.end} /></div>}
          {undo && <p role="status" className="mb-6 flex items-center justify-between gap-4 bg-sand px-4 py-2">{undo.title} was removed.<button type="button" className="link min-h-11 px-2" onClick={() => { editTrip(t.id, (x) => ({ ...x, items: undo.was })); setUndo(null); }}>Undo</button></p>}
          {n > 3 && <nav aria-label="Days" className="no-print mb-8 flex gap-1 overflow-x-auto border-b border-line">{days.map((d) => <a key={d} href={`#day-${d}`} className="shrink-0 px-3 py-2.5 hover:text-ocean-deep"><span className="sr-only">Day </span>{d}<span className="ml-1.5 text-sm text-mute-deep">{fmtDay(addDays(t.start, d - 1), { weekday: "short" })}</span></a>)}</nav>}
          <h2 className="sr-only">Itinerary</h2><div className="space-y-12">{t.items.some((i) => i.day === 0) && Day(0)}{days.map(Day)}</div>
        </div>
        <aside className="min-w-0 space-y-10">
          <section><h2 className="t-h3 mb-4">Route</h2><LazyMap label={`Map of ${t.name}`} inline points={points} route={route} active={on} onPick={setOn} maxZoom={11} className="h-80" /><p className="mt-3 text-[.94rem] text-mute-deep" aria-live="polite">{picked ? <Link className="link" href={picked.href}>{picked.title}</Link> : km > 0 ? `About ${Math.round(km).toLocaleString("en-GB")} km between stops, in a straight line.` : points.length ? "Select a marker to see its name." : "Add a destination to see it here."}</p><Link className="link no-print mt-2 inline-block" href={`/map/?trip=${t.id}`}>Open the full map</Link></section>
          <section className="bg-white p-6"><h2 className="t-h3 mb-5">Budget</h2><BudgetStats t={t} small /><Link className="btn btn-line no-print mt-6 w-full" href={`/budget/?trip=${t.id}`}>Edit budget</Link></section>
          <section className="no-print"><h2 className="t-h3 mb-3">Saved for this trip</h2>{savedHere.length ? <ul className="divide-y divide-line border-y border-line">{savedHere.map((r) => <li key={r.ref} className="flex items-center gap-3 py-2.5"><Photo id={r.photo} decorative max={330} sizes="64px" className="h-12 w-16 shrink-0" /><span className="min-w-0 flex-1">{r.title}<span className="block text-sm text-mute-deep">{r.kind === "stay" ? "Stay" : "Experience"}</span></span><button type="button" className="btn btn-line btn-sm" aria-label={`Add ${r.title} to this trip`} onClick={() => addToTrip(t.id, r.ref)}>Add</button></li>)}</ul> : <p className="text-mute-deep">Save stays and experiences in {stops.length ? stops.map((s) => s.name).join(" or ") : "your destinations"} and they will wait here.</p>}</section>
          <section><h2 className="t-h3 mb-3">Notes</h2><textarea aria-label="Trip notes" rows={6} maxLength={5000} className="field" placeholder="Visas, bookings, things to remember" value={t.notes} onChange={(e) => editTrip(t.id, (x) => ({ ...x, notes: e.target.value }))} /></section>
        </aside>
      </div>
      <Dialog open={!!form} onClose={() => setForm(null)} title={form?.item ? "Edit item" : `Add to day ${form?.day}`}>{form && <ItemForm t={t} item={form.item} day={form.day} onClose={() => setForm(null)} />}</Dialog>
      <Dialog open={pick !== null} onClose={() => setPick(null)} title={`Add to day ${pick}`}>{pick !== null && <PlacePicker near={t.dests} kinds={["stay", "exp"]} taken={t.items.filter((i) => i.ref).map((i) => i.ref!)} onAdd={(r: ItemRef) => { addToTrip(t.id, r, pick); say(`${resolve(r)!.title} added to day ${pick}.`); }} />}</Dialog>
      <Dialog open={setup} onClose={() => setSetup(false)} title="Edit trip"><Setup t={t} done={() => setSetup(false)} onDelete={() => { setSetup(false); setDel(true); }} /></Dialog>
      <Dialog open={del} onClose={() => setDel(false)} title={`Delete ${t.name}?`}><p>The itinerary, notes and budget are removed for good.</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" className="btn btn-solid" onClick={() => { onLeave(); removeTrip(t.id); say("Trip deleted."); }}>Delete trip</button><button type="button" className="btn btn-line" onClick={() => setDel(false)}>Keep it</button></div></Dialog>
    </div>
  );
}
function Setup({ t, done, onDelete }: { t: Trip; done: () => void; onDelete: () => void }) {
  const [name, setName] = useState(t.name), [dests, setDests] = useState(t.dests), [start, setStart] = useState(t.start), [end, setEnd] = useState(t.end), [cover, setCover] = useState<PhotoId>(t.cover), [err, setErr] = useState("");
  const covers = [...new Set<PhotoId>([t.cover, ...dests.flatMap((d) => [destById[d].photo, ...destById[d].gallery])])];
  const save = (e: React.FormEvent) => { e.preventDefault(); if (!name.trim()) return setErr("Give the trip a name."); if (!validDay(start) || !validDay(end) || end < start) return setErr("Check the dates. The end must be on or after the start."); if (parseDay(end).getTime() - parseDay(start).getTime() > 90 * 864e5) return setErr("Trips can be up to 90 days long."); editTrip(t.id, (x) => ({ ...setDates(x, start, end), name: name.trim(), dests, cover })); done(); };
  return <form noValidate onSubmit={save} className="grid gap-5"><Field label="Trip name"><input className="field" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></Field><div><span className="label">Destinations</span><DestPicker value={dests} onChange={setDests} /></div>
    <div className="grid grid-cols-2 gap-3"><Field label="From"><input type="date" className="field" value={start} onChange={(e) => { setStart(e.target.value); if (end < e.target.value) setEnd(e.target.value); }} /></Field><Field label="To"><input type="date" className="field" min={start} value={end} onChange={(e) => setEnd(e.target.value)} /></Field></div>
    <fieldset><legend className="label">Cover photograph</legend><div className="flex flex-wrap gap-2">{covers.map((c) => <button key={c} type="button" aria-pressed={c === cover} aria-label={photos[c].alt} onClick={() => setCover(c)} className={cx("border-2 p-0.5", c === cover ? "border-ink" : "border-transparent")}><Photo id={c} decorative max={330} sizes="88px" className="h-14 w-20" /></button>)}</div></fieldset>
    {err && <p role="alert" className="font-medium text-alert">{err}</p>}<div className="flex flex-wrap items-center justify-between gap-3"><button className="btn btn-solid">Save trip</button><button type="button" className="link min-h-11 text-alert" onClick={onDelete}>Delete this trip</button></div></form>;
}
export function TripCards({ trips }: { trips: Trip[] }) {
  const { fmt } = useMoney();
  return <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{trips.map((t) => <article key={t.id} className="group relative"><div className="aspect-[4/3] overflow-hidden"><Photo id={photos[t.cover] ? t.cover : "lofoten"} decorative sizes="(min-width:1024px) 30vw, 92vw" className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" /></div><h2 className="t-h3 mt-4 break-words"><Link href={`/planner/?trip=${t.id}`} className="after:absolute after:inset-0">{t.name}</Link></h2><p className="mt-1 text-mute-deep">{fmtRange(t.start, t.end)}</p><p className="mt-2 text-[.94rem]">{t.items.length} {t.items.length === 1 ? "item" : "items"}, {fmt(totals(t).est)} estimated</p></article>)}</div>;
}
export function Planner() {
  const { trips } = useStore(), ready = useReady(), router = useRouter();
  const [id, setId] = useState(""), [make, setMake] = useState(false), [missing, setMissing] = useState(false);
  const t = trips.find((x) => x.id === id);
  return (
    <>
      <OnQuery onQuery={(q) => {
        const want = q.get("trip") ?? ""; setId(want); setMissing(!!want); setMake(q.has("new"));
        if (q.has("sample")) { let go = ""; set((s) => { const old = s.trips.find((x) => x.name === "Kyoto in November (sample)"); if (old) { go = old.id; return s; } const n = sample(); go = n.id; return { ...s, trips: [n, ...s.trips] }; }); router.replace(`/planner/?trip=${go}`); }
      }} />
      {ready && t ? <Editor key={t.id} t={t} onLeave={() => { setId(""); setMissing(false); router.replace("/planner/"); }} /> : (
        <><PageHead title="Trip planner" aside={<button type="button" className="btn btn-solid" onClick={() => setMake(true)}><Plus size={18} aria-hidden />New trip</button>}>Decide where and when, fill the days, and keep the cost in view.</PageHead>
          <div className="wrap pb-24">{!ready ? <p role="status">Loading your trips</p> : <>{missing && <div className="mb-8"><Note>That trip is not in this browser. It may have been deleted, or made on another device.</Note></div>}{trips.length ? <TripCards trips={trips} /> : <Empty title="No trips yet" action={<><button type="button" className="btn btn-solid" onClick={() => setMake(true)}>Plan a trip</button><Link href="/planner/?sample=1" className="btn btn-line">Open a sample trip</Link></>}>Start with one destination and a pair of dates. You can change everything later.</Empty>}</>}</div></>)}
      <NewTrip open={make} onClose={() => { setMake(false); if (location.search.includes("new")) router.replace("/planner/"); }} onMade={(x) => { setMake(false); router.push(`/planner/?trip=${x}`); }} />
    </>
  );
}
