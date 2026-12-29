"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { airports } from "@/data/airports";
import { clearLocal, editProfile, get, say, toggleSave, useReady, useStore, useUser } from "@/lib/store";
import { accountsOn, supabase } from "@/lib/supabase";
import { BASE, resolve } from "@/lib/util";
import { RefCard } from "./cards";
import { emailOk } from "./Newsletter";
import { MyCollections } from "./MyCollections";
import { TripCards } from "./Planner";
import { CurrencyPicker } from "./Budget";
import { Dialog, Empty, Field, Note } from "./ui";
import { OnQuery } from "./Query";

type Mode = "in" | "up" | "forgot";
const plain = (m: string) => /invalid login/i.test(m) ? "That email and password do not match an account." : /already registered/i.test(m) ? "There is already an account with this email. Sign in instead." : /not confirmed/i.test(m) ? "Confirm your email first. The link is in the message we sent you." : /rate|seconds/i.test(m) ? "Too many attempts. Wait a minute and try again." : /fetch|network/i.test(m) ? "The account service could not be reached. Check your connection." : m;
function AuthForm() {
  const [mode, setMode] = useState<Mode>("in"), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [err, setErr] = useState(""), [ok, setOk] = useState(""), [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setOk("");
    if (!emailOk(email)) return setErr("Enter a full email address.");
    if (mode === "in" && !pw) return setErr("Enter your password.");
    if (mode === "up" && pw.length < 10) return setErr("Use at least 10 characters for the password.");
    setBusy(true);
    try {
      const { auth } = await supabase(), here = `${location.origin}${BASE}/account/`;
      if (mode === "in") { const { error } = await auth.signInWithPassword({ email, password: pw }); if (error) throw error; }
      if (mode === "up") { const { data, error } = await auth.signUp({ email, password: pw, options: { emailRedirectTo: here } }); if (error) throw error; if (!data.session) setOk("Check your inbox. Open the link we sent to confirm your email."); }
      if (mode === "forgot") { const { error } = await auth.resetPasswordForEmail(email, { redirectTo: `${here}?reset=1` }); if (error) throw error; setOk("If there is an account for that email, a reset link is on its way."); }
    } catch (x) { setErr(plain((x as Error).message)); } finally { setBusy(false); }
  };
  const swap = (m: Mode) => { setMode(m); setErr(""); setOk(""); };
  return (
    <form noValidate onSubmit={submit} className="grid gap-4 bg-white p-6 md:p-8">
      <h2 className="t-h3">{mode === "in" ? "Sign in" : mode === "up" ? "Create an account" : "Reset your password"}</h2>
      <Field label="Email"><input type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      {mode !== "forgot" && <Field label="Password" hint={mode === "up" ? "At least 10 characters." : undefined}><input type="password" autoComplete={mode === "up" ? "new-password" : "current-password"} className="field" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>}
      {err && <p role="alert" className="font-medium text-alert">{err}</p>}{ok && <p role="status" className="font-medium text-ocean-deep">{ok}</p>}
      <button className="btn btn-solid" disabled={busy}>{mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}</button>
      <p className="flex flex-wrap gap-x-6 gap-y-2">{mode !== "in" && <button type="button" className="link min-h-11" onClick={() => swap("in")}>Sign in</button>}{mode !== "up" && <button type="button" className="link min-h-11" onClick={() => swap("up")}>Create an account</button>}{mode !== "forgot" && <button type="button" className="link min-h-11" onClick={() => swap("forgot")}>Forgot your password?</button>}</p>
    </form>);
}
function NewPassword({ done }: { done: () => void }) {
  const [pw, setPw] = useState(""), [err, setErr] = useState("");
  return <form noValidate className="grid max-w-md gap-4 bg-white p-6" onSubmit={async (e) => { e.preventDefault(); if (pw.length < 10) return setErr("Use at least 10 characters."); try { const { error } = await (await supabase()).auth.updateUser({ password: pw }); if (error) throw error; say("Password changed."); done(); } catch (x) { setErr(plain((x as Error).message)); } }}><h2 className="t-h3">Choose a new password</h2><Field label="New password" error={err}><input type="password" autoComplete="new-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} /></Field><button className="btn btn-solid">Change password</button></form>;
}
/** Crops to a 256px square so that a phone photograph becomes a few kilobytes. */
async function shrink(file: File): Promise<Blob> {
  const b = await createImageBitmap(file), s = Math.min(b.width, b.height), c = document.createElement("canvas"); c.width = c.height = 256;
  c.getContext("2d")!.drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, 256, 256);
  return new Promise((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error("image"))), "image/jpeg", 0.85));
}
function ProfileForm() {
  const { profile: p } = useStore(), user = useUser(), [busy, setBusy] = useState(false);
  const [v, setV] = useState({ name: p.name, home: p.home, bio: p.bio });
  useEffect(() => setV({ name: p.name, home: p.home, bio: p.bio }), [p.name, p.home, p.bio]);
  const photo = async (f?: File) => {
    if (!f) return; if (!f.type.startsWith("image/")) return say("Choose an image file, such as a JPEG or PNG."); setBusy(true);
    try {
      const b = await shrink(f);
      if (user) { const db = await supabase(), path = `${user.id}/avatar-${Date.now()}.jpg`; const { error } = await db.storage.from("voyage-avatars").upload(path, b, { contentType: "image/jpeg" }); if (error) throw error; editProfile({ avatar: db.storage.from("voyage-avatars").getPublicUrl(path).data.publicUrl }); }
      else editProfile({ avatar: await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(b); }) });
      say("Profile photo updated.");
    } catch { say("That image could not be used. Try a JPEG or PNG."); } finally { setBusy(false); }
  };
  return <form className="grid gap-5 md:grid-cols-[auto_1fr] md:gap-10" onSubmit={(e) => { e.preventDefault(); editProfile({ name: v.name.trim(), home: v.home.trim(), bio: v.bio.trim() }); say("Profile saved."); }}>
    <div className="flex items-center gap-4 md:block">{p.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.avatar} alt="Your profile photo" className="size-28 rounded-full object-cover md:size-36" /> : <span aria-hidden className="serif grid size-28 place-items-center rounded-full bg-sand text-[3rem] md:size-36">{(p.name || "V")[0].toUpperCase()}</span>}
      <div className="md:mt-4"><label className="link cursor-pointer py-2 focus-within:outline-2">{busy ? "Uploading" : p.avatar ? "Change photo" : "Add a photo"}<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { void photo(e.target.files?.[0]); e.target.value = ""; }} /></label>{p.avatar && <button type="button" className="link ml-4 py-2" onClick={() => editProfile({ avatar: "" })}>Remove</button>}</div></div>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Name"><input className="field" autoComplete="name" maxLength={60} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field><Field label="Home city"><input className="field" list="home-city" maxLength={60} value={v.home} onChange={(e) => setV({ ...v, home: e.target.value })} /><datalist id="home-city">{airports.map((a) => <option key={a.code} value={a.city} />)}</datalist></Field>
      <Field label="How you like to travel" className="sm:col-span-2"><textarea className="field" rows={3} maxLength={300} placeholder="Slowly, by train, with one good dinner" value={v.bio} onChange={(e) => setV({ ...v, bio: e.target.value })} /></Field><div className="flex flex-wrap items-center gap-6 sm:col-span-2"><button className="btn btn-solid">Save profile</button><CurrencyPicker /></div></div></form>;
}
export function Account() {
  const s = useStore(), user = useUser(), ready = useReady();
  const [on, setOn] = useState(false), [reset, setReset] = useState(false), [wipe, setWipe] = useState(false);
  useEffect(() => { setOn(accountsOn()); }, []);
  const saved = (k: string) => s.saves.filter((x) => x.startsWith(k));
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(get(), null, 2)], { type: "application/json" })); a.download = "voyage-data.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  return (
    <div className="wrap pb-24 pt-12 md:pt-16">
      <OnQuery onQuery={(q) => setReset(q.has("reset"))} />
      <h1 className="t-h1">{s.profile.name ? `Hello, ${s.profile.name.split(" ")[0]}` : "Your VOYAGE"}</h1>
      <p className="lead mt-4 max-w-[56ch] text-mute-deep">{user ? `Signed in as ${user.email}.` : on ? "Sign in to keep your trips on every device." : "Your trips, saved places and collections, kept in this browser."}</p>
      <nav aria-label="On this page" className="mt-8 flex gap-7 overflow-x-auto border-b border-line">{[["Trips", "trips", s.trips.length], ["Saved places", "saved", s.saves.length], ["Collections", "collections", s.collections.length], ["Profile", "profile", null]].map(([t, h, n]) => <a key={h as string} href={`#${h}`} className="shrink-0 py-3 hover:text-ocean-deep">{t}{n !== null && <span className="ml-1.5 text-mute-deep">{n}</span>}</a>)}</nav>
      {!ready ? <p role="status" className="py-10">Loading</p> : <>
        {reset && user && <div className="mt-10"><NewPassword done={() => { setReset(false); history.replaceState(null, "", location.pathname); }} /></div>}
        {on && !user && <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr]"><AuthForm /><div className="self-center"><h2 className="t-h2">Everything you have planned comes with you</h2><p className="lead mt-4 max-w-[44ch] text-mute-deep">Trips and saved places already in this browser are added to your account when you sign in.</p></div></div>}
        {!on && <div className="mt-8"><Note title="Accounts are not open yet">You can use everything here without one. Your data stays on this device, so clearing your browser will erase it. Download a copy below if it matters to you.</Note></div>}
        <section id="trips" className="scroll-mt-28 pt-16"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="t-h2">My trips</h2><Link className="btn btn-line btn-sm" href="/planner/?new=1">New trip</Link></div>{s.trips.length ? <TripCards trips={s.trips} /> : <Empty title="No trips yet" action={<Link className="btn btn-solid" href="/planner/?new=1">Plan a trip</Link>}>Your itineraries will appear here.</Empty>}</section>
        <section id="saved" className="scroll-mt-28 pt-20"><h2 className="t-h2 mb-8">Saved places</h2>{s.saves.length ? <div className="space-y-12">{([["dest:", "Destinations"], ["stay:", "Stays"], ["exp:", "Experiences"]] as const).filter(([k]) => saved(k).length).map(([k, t]) => <div key={k}><h3 className="t-h3 mb-5">{t}</h3><div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">{saved(k).map((i) => <RefCard key={i} item={i}><button type="button" className="link mt-1 py-1 text-[.94rem]" aria-label={`Remove ${resolve(i)?.title} from saved`} onClick={() => toggleSave(i)}>Remove</button></RefCard>)}</div></div>)}</div> : <Empty title="Nothing saved yet" action={<Link className="btn btn-line" href="/explore/">Explore destinations</Link>}>Use the bookmark on any place to keep it here.</Empty>}</section>
        <section id="collections" className="scroll-mt-28 pt-20"><h2 className="t-h2 mb-8">My collections</h2><MyCollections /></section>
        <section id="profile" className="scroll-mt-28 pt-20"><h2 className="t-h2 mb-8">Profile</h2><ProfileForm />
          <div className="mt-14 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-6"><button type="button" className="link min-h-11" onClick={download}>Download my data</button>{user ? <button type="button" className="link min-h-11" onClick={async () => { await (await supabase()).auth.signOut({ scope: "local" }); say("Signed out."); }}>Sign out</button> : <button type="button" className="link min-h-11" onClick={() => setWipe(true)}>Erase data in this browser</button>}</div></section>
        <Dialog open={wipe} onClose={() => setWipe(false)} title="Erase everything?"><p>Trips, saved places, collections and your profile will be deleted from this browser. This cannot be undone.</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" className="btn btn-solid" onClick={() => { clearLocal(); setWipe(false); say("Your data was erased from this browser."); }}>Erase my data</button><button type="button" className="btn btn-line" onClick={() => setWipe(false)}>Keep it</button></div></Dialog></>}
    </div>);
}
