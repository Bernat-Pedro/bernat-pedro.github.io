"use client";
import { accountsOn, supabase } from "./supabase";
import { clearLocal, get, replaceAll, say, setSync, setUser, type MyCollection, type State, type Trip } from "./store";

let uidNow = "";
let queue: Promise<unknown> = Promise.resolve();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
type Res = { error: { message: string } | null };
const run = (f: () => PromiseLike<Res>) => {
  queue = queue.then(f).then((r) => { if ((r as Res)?.error) throw new Error((r as Res).error!.message); })
    .catch(() => say("That change is kept in this browser but did not reach your account. Check your connection and try again."));
};
const later = (key: string, f: () => void) => { clearTimeout(timers.get(key)); timers.set(key, setTimeout(() => { timers.delete(key); f(); }, 700)); };

const tripRow = (t: Trip) => ({ id: t.id, user_id: uidNow, name: t.name, start_date: t.start, end_date: t.end, data: t, updated_at: new Date(t.updated).toISOString() });
const colRow = (c: MyCollection) => ({ id: c.id, user_id: uidNow, name: c.name, items: c.items, updated_at: new Date(c.updated).toISOString() });

async function push(prev: State, next: State) {
  const db = await supabase();
  for (const t of next.trips) if (prev.trips.find((x) => x.id === t.id) !== t) later(`t${t.id}`, () => { const now = get().trips.find((x) => x.id === t.id); if (now) run(() => db.from("trips").upsert(tripRow(now))); });
  for (const t of prev.trips) if (!next.trips.some((x) => x.id === t.id)) run(() => db.from("trips").delete().eq("id", t.id));
  for (const c of next.collections) if (prev.collections.find((x) => x.id === c.id) !== c) later(`c${c.id}`, () => { const now = get().collections.find((x) => x.id === c.id); if (now) run(() => db.from("collections").upsert(colRow(now))); });
  for (const c of prev.collections) if (!next.collections.some((x) => x.id === c.id)) run(() => db.from("collections").delete().eq("id", c.id));
  const add = next.saves.filter((x) => !prev.saves.includes(x)), del = prev.saves.filter((x) => !next.saves.includes(x));
  if (add.length) run(() => db.from("saves").upsert(add.map((item) => ({ user_id: uidNow, item }))));
  if (del.length) run(() => db.from("saves").delete().eq("user_id", uidNow).in("item", del));
  if (prev.profile !== next.profile) later("profile", () => { const p = get().profile; run(() => db.from("profiles").upsert({ id: uidNow, display_name: p.name, home_city: p.home, bio: p.bio, avatar_url: p.avatar.startsWith("data:") ? "" : p.avatar, currency: p.currency })); });
}

/** Reads the account, adds anything made in this browser before signing in, and saves the result. */
async function pull() {
  const db = await supabase();
  const [t, c, s, p] = await Promise.all([db.from("trips").select("data"), db.from("collections").select("id,name,items,updated_at"), db.from("saves").select("item").order("created_at", { ascending: false }), db.from("profiles").select("*").eq("id", uidNow).maybeSingle()]);
  if (t.error || c.error || s.error || p.error) { say("Your account opened, but its trips could not be loaded. Nothing has been changed."); return; }
  const local = get();
  const merge = <T extends { id: string; updated: number }>(a: T[], b: T[]) => {
    const m = new Map(a.map((x) => [x.id, x]));
    for (const x of b) { const y = m.get(x.id); if (!y || x.updated > y.updated) m.set(x.id, x); }
    return [...m.values()].sort((x, y) => y.updated - x.updated);
  };
  const remote: State = {
    trips: (t.data ?? []).map((r) => r.data as Trip),
    collections: (c.data ?? []).map((r) => ({ id: r.id, name: r.name, items: r.items, updated: Date.parse(r.updated_at) })),
    saves: (s.data ?? []).map((r) => r.item),
    profile: p.data ? { name: p.data.display_name ?? "", home: p.data.home_city ?? "", bio: p.data.bio ?? "", avatar: p.data.avatar_url ?? "", currency: p.data.currency ?? "EUR" } : local.profile,
  };
  const next: State = { trips: merge(remote.trips, local.trips), collections: merge(remote.collections, local.collections), saves: [...new Set([...remote.saves, ...local.saves])], profile: remote.profile };
  replaceAll(next);
  setSync((a, b) => { void push(a, b); });
  await push(remote, get());
}

let started = false;
export async function startSync(onRecovery: () => void) {
  if (started || !accountsOn()) return;
  started = true;
  const db = await supabase();
  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") onRecovery();
    const u = session?.user;
    if (u && u.id !== uidNow) { uidNow = u.id; setUser({ id: u.id, email: u.email ?? "" }); setTimeout(() => { void pull(); }, 0); }
    // Clearing this browser on sign-out keeps one person's trips from appearing for the next.
    if (event === "SIGNED_OUT" && uidNow) { uidNow = ""; setSync(null); setUser(null); clearLocal(); }
  });
}
