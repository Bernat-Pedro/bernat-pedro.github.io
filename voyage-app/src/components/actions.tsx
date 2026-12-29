"use client";
import { useState } from "react";
import { Bookmark, CalendarPlus, FolderPlus } from "lucide-react";
import type { ItemRef } from "@/data/collections";
import { addCollection, addToTrip, addTrip, editCollection, isSaved, newTrip, say, toggleSave, useStore } from "@/lib/store";
import { addDays, cx, fmtRange, resolve, toDay, validDay } from "@/lib/util";
import { Dialog, Field } from "./ui";

export function SaveButton({ item, label, className }: { item: ItemRef; label?: boolean; className?: string }) {
  const on = isSaved(useStore(), item), name = resolve(item)?.title;
  return (
    <button type="button" aria-pressed={on} aria-label={label ? undefined : on ? `Remove ${name} from saved` : `Save ${name}`} onClick={() => toggleSave(item)}
      className={cx(label ? "btn btn-line" : "icon-btn bg-white/95 text-ink hover:bg-white", className)}>
      <Bookmark size={18} strokeWidth={1.6} className={on ? "fill-gold stroke-gold-deep" : ""} aria-hidden />{label && (on ? "Saved" : "Save")}
    </button>
  );
}

export function AddToTrip({ item, className, compact }: { item: ItemRef; className?: string; compact?: boolean }) {
  const { trips } = useStore();
  const [open, setOpen] = useState(false);
  const r = resolve(item)!;
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [err, setErr] = useState("");
  const begin = () => {
    const s = addDays(toDay(new Date()), 30);
    setName(`${r.dest.name} trip`); setStart(s); setEnd(addDays(s, r.dest.days[0])); setErr(""); setOpen(true);
  };
  const done = (id: string, trip: string) => { setOpen(false); say(`${r.title} added to ${trip}.`, `/planner/?trip=${id}`, "Open trip"); };
  const create = () => {
    if (!name.trim()) return setErr("Give the trip a name.");
    if (!validDay(start) || !validDay(end)) return setErr("Choose a start and an end date.");
    if (end < start) return setErr("The end date is before the start date.");
    const t = newTrip({ name: name.trim(), dests: [r.dest.id], start, end });
    addTrip(t);
    if (r.kind !== "dest") addToTrip(t.id, item);
    done(t.id, t.name);
  };
  return (
    <>
      <button type="button" onClick={begin} className={cx("btn", compact ? "btn-line btn-sm" : "btn-solid", className)}><CalendarPlus size={18} strokeWidth={1.6} aria-hidden />Add to trip</button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Add ${r.title} to a trip`}>
        {trips.length > 0 && (
          <ul className="mb-7 divide-y divide-line border-y border-line">
            {trips.map((t) => {
              const inIt = r.kind === "dest" ? t.dests.includes(r.id) : t.items.some((i) => i.ref === item);
              return (
                <li key={t.id}><button type="button" className="flex w-full items-center justify-between gap-4 py-3 text-left hover:text-ocean-deep" onClick={() => { if (!inIt) addToTrip(t.id, item); done(t.id, t.name); }}>
                  <span><strong className="block font-semibold">{t.name}</strong><span className="text-sm text-mute-deep">{fmtRange(t.start, t.end)}</span></span>
                  <span className="shrink-0 text-sm">{inIt ? "Already added" : "Add"}</span>
                </button></li>
              );
            })}
          </ul>
        )}
        <form noValidate onSubmit={(e) => { e.preventDefault(); create(); }} className="grid gap-4">
          <h3 className="text-[1.35rem]">{trips.length ? "Or start a new trip" : "Start your first trip"}</h3>
          <Field label="Trip name"><input className="field" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="From"><input type="date" className="field" value={start} onChange={(e) => { setStart(e.target.value); if (end < e.target.value) setEnd(e.target.value); }} /></Field>
            <Field label="To"><input type="date" className="field" value={end} min={start} onChange={(e) => setEnd(e.target.value)} /></Field>
          </div>
          {err && <p role="alert" className="font-medium text-alert">{err}</p>}
          <button className="btn btn-solid">Create trip</button>
        </form>
      </Dialog>
    </>
  );
}

export function AddToCollection({ item, className }: { item: ItemRef; className?: string }) {
  const { collections } = useStore();
  const [open, setOpen] = useState(false), [name, setName] = useState("");
  const r = resolve(item)!;
  return (
    <>
      <button type="button" className={cx("btn btn-line", className)} onClick={() => setOpen(true)}><FolderPlus size={18} strokeWidth={1.6} aria-hidden />Collect</button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Add ${r.title} to a collection`}>
        {collections.length > 0 && <ul className="mb-6 divide-y divide-line border-y border-line">{collections.map((c) => {
          const on = c.items.includes(item);
          return <li key={c.id}><label className="flex min-h-12 items-center gap-3 py-2"><input type="checkbox" className="size-5 accent-ocean-deep" checked={on} onChange={() => editCollection(c.id, (x) => ({ ...x, items: on ? x.items.filter((i) => i !== item) : [...x.items, item] }))} />{c.name}<span className="ml-auto text-sm text-mute-deep">{c.items.length} {c.items.length === 1 ? "place" : "places"}</span></label></li>;
        })}</ul>}
        <form className="flex items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; addCollection(name.trim(), [item]); say(`${r.title} added to ${name.trim()}.`, "/collections/#mine", "See collections"); setName(""); setOpen(false); }}>
          <Field label="New collection" className="flex-1"><input className="field" value={name} maxLength={60} placeholder="Someday, with the children" onChange={(e) => setName(e.target.value)} /></Field>
          <button className="btn btn-solid" disabled={!name.trim()}>Create</button>
        </form>
      </Dialog>
    </>
  );
}

export function ShareButton({ title }: { title: string }) {
  const share = async () => {
    const url = location.href.split("#")[0];
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); say("Link copied."); } catch { say(`Copy this link: ${url}`); }
  };
  return <button type="button" className="btn btn-line btn-sm" onClick={share}>Share this page</button>;
}
