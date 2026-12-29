"use client";
import { useSyncExternalStore } from "react";
import type { ItemRef } from "@/data/collections";
import type { PhotoId } from "@/data/photos";
import { destById } from "@/data/destinations";
import { addDays, dayCount, resolve, toDay, uid } from "./util";

export const CATS = { flights: "Flights", stay: "Accommodation", food: "Food", transport: "Transport", activities: "Activities", shopping: "Shopping", other: "Other expenses" } as const;
export type Cat = keyof typeof CATS;
export const CAT_KEYS = Object.keys(CATS) as Cat[];
export type ItemKind = "stay" | "exp" | "dest" | "activity" | "transport" | "note";
export type TripItem = { id: string; day: number; kind: ItemKind; ref?: ItemRef; title: string; time: string; note: string; cost: number; nights: number };
export type Trip = { id: string; name: string; cover: PhotoId; dests: string[]; start: string; end: string; items: TripItem[]; limit: number; lines: Record<Cat, { est: number; act: number }>; notes: string; updated: number };
export type MyCollection = { id: string; name: string; items: ItemRef[]; updated: number };
export type Profile = { name: string; home: string; bio: string; avatar: string; currency: string };
export type State = { saves: ItemRef[]; trips: Trip[]; collections: MyCollection[]; profile: Profile };
export type User = { id: string; email: string } | null;

const KEY = "voyage.v1";
const empty: State = { saves: [], trips: [], collections: [], profile: { name: "", home: "", bio: "", avatar: "", currency: "EUR" } };
let state: State = empty;
let loaded = false;
let user: User = null;
let toast: { text: string; href?: string; label?: string; n: number } | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
type Listener = (prev: State, next: State) => void;
let onChange: Listener | null = null;
export const setSync = (f: Listener | null) => { onChange = f; };

function clean(raw: unknown): State {
  const r = (raw ?? {}) as Partial<State>;
  return {
    saves: (r.saves ?? []).filter((x) => resolve(x)),
    trips: (r.trips ?? []).filter((t) => t && t.id && t.start && t.end).map((t) => ({ ...newTrip({}), ...t, lines: { ...blankLines(), ...t.lines } })),
    collections: (r.collections ?? []).filter((c) => c && c.id),
    profile: { ...empty.profile, ...r.profile },
  };
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const s = localStorage.getItem(KEY); if (s) state = clean(JSON.parse(s)); } catch { /* private browsing: carry on in memory */ }
  window.addEventListener("storage", (e) => { if (e.key === KEY && e.newValue) { try { state = clean(JSON.parse(e.newValue)); emit(); } catch { /* ignore */ } } });
}
let warned = false;
export function set(fn: (s: State) => State, sync = true) {
  load();
  const prev = state;
  state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { if (!warned) { warned = true; say("This browser is not storing data, so changes will be lost when you close the page."); } }
  emit();
  if (sync && user) onChange?.(prev, state);
}
export const get = () => { load(); return state; };
export const setUser = (u: User) => { user = u; emit(); };
const subscribe = (f: () => void) => {
  subs.add(f);
  if (!loaded) { load(); queueMicrotask(emit); }
  return () => { subs.delete(f); };
};
export const useStore = () => useSyncExternalStore(subscribe, () => state, () => empty);
export const useReady = () => useSyncExternalStore(subscribe, () => loaded, () => false);
export const useUser = () => useSyncExternalStore(subscribe, () => user, () => null);
export const useToast = () => useSyncExternalStore(subscribe, () => toast, () => null);
export function say(text: string, href?: string, label?: string) { toast = { text, href, label, n: Date.now() }; emit(); }
export function hush() { toast = null; emit(); }

export const blankLines = () => Object.fromEntries(CAT_KEYS.map((k) => [k, { est: 0, act: 0 }])) as Trip["lines"];
export function newTrip(p: Partial<Trip>): Trip {
  const start = p.start ?? addDays(toDay(new Date()), 30);
  const dests = p.dests ?? [];
  const len = dests.reduce((n, d) => n + (destById[d]?.days[0] ?? 0), 0) || 4;
  return { id: uid(), name: "New trip", cover: dests[0] ? destById[dests[0]].photo : "lofoten", items: [], limit: 0, lines: blankLines(), notes: "", updated: Date.now(), ...p, dests, start, end: p.end ?? addDays(start, len - 1) };
}
export const addTrip = (t: Trip) => set((s) => ({ ...s, trips: [t, ...s.trips] }));
export const editTrip = (id: string, f: (t: Trip) => Trip) => set((s) => ({ ...s, trips: s.trips.map((t) => (t.id === id ? { ...f(t), updated: Date.now() } : t)) }));
export const removeTrip = (id: string) => set((s) => ({ ...s, trips: s.trips.filter((t) => t.id !== id) }));
export const tripDays = (t: Trip) => dayCount(t.start, t.end);
export function setDates(t: Trip, start: string, end: string): Trip {
  const e = end < start ? start : end, n = dayCount(start, e);
  // Items from days that no longer exist go back to "Not scheduled yet" rather than being lost.
  return { ...t, start, end: e, items: t.items.map((i) => (i.day > n ? { ...i, day: 0 } : i)) };
}
export function addToTrip(id: string, ref: ItemRef, day = 0) {
  const r = resolve(ref);
  if (!r) return;
  editTrip(id, (t) => {
    const dests = t.dests.includes(r.dest.id) ? t.dests : [...t.dests, r.dest.id];
    if (r.kind === "dest") return { ...t, dests, cover: t.dests.length ? t.cover : r.photo };
    const nights = r.kind === "stay" ? Math.max(1, Math.min(tripDays(t) - 1, r.dest.days[0])) : 1;
    return { ...t, dests, items: [...t.items, { id: uid(), day, kind: r.kind, ref, title: r.title, time: "", note: "", cost: r.cost ?? 0, nights }] };
  });
}
export const itemTotal = (i: TripItem) => i.cost * (i.kind === "stay" ? i.nights : 1);
const itemCat = (i: TripItem): Cat => (i.kind === "stay" ? "stay" : i.kind === "transport" ? "transport" : "activities");
export function totals(t: Trip) {
  const rows = CAT_KEYS.map((k) => {
    const plan = t.items.filter((i) => i.kind !== "note" && itemCat(i) === k).reduce((n, i) => n + itemTotal(i), 0);
    return { key: k, plan, est: plan + t.lines[k].est, act: t.lines[k].act };
  });
  const est = rows.reduce((n, r) => n + r.est, 0), act = rows.reduce((n, r) => n + r.act, 0);
  return { rows, est, act, left: t.limit - act, daily: est / tripDays(t), days: tripDays(t) };
}

export const isSaved = (s: State, ref: ItemRef) => s.saves.includes(ref);
export const toggleSave = (ref: ItemRef) => {
  const on = get().saves.includes(ref);
  set((s) => ({ ...s, saves: on ? s.saves.filter((x) => x !== ref) : [ref, ...s.saves] }));
  if (on) say("Removed from your saved places."); else say("Saved.", "/account/#saved", "See saved places");
};
export const addCollection = (name: string, items: ItemRef[] = []) => { const c = { id: uid(), name, items, updated: Date.now() }; set((s) => ({ ...s, collections: [c, ...s.collections] })); return c; };
export const editCollection = (id: string, f: (c: MyCollection) => MyCollection) => set((s) => ({ ...s, collections: s.collections.map((c) => (c.id === id ? { ...f(c), updated: Date.now() } : c)) }));
export const removeCollection = (id: string) => set((s) => ({ ...s, collections: s.collections.filter((c) => c.id !== id) }));
export const editProfile = (p: Partial<Profile>) => set((s) => ({ ...s, profile: { ...s.profile, ...p } }));
export const replaceAll = (s: State) => set(() => clean(s), false);
export const clearLocal = () => set(() => empty, false);
