"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { destinations } from "@/data/destinations";
import { experiences } from "@/data/experiences";
import { stays } from "@/data/stays";
import type { ItemRef } from "@/data/collections";
import { addCollection, editCollection, removeCollection, say, useStore, type MyCollection } from "@/lib/store";
import { has, KIND_LABEL, resolve } from "@/lib/util";
import { RefCard } from "./cards";
import { Dialog, Empty, Field } from "./ui";

const EVERY = [...destinations.map((d) => `dest:${d.id}`), ...stays.map((s) => `stay:${s.id}`), ...experiences.map((e) => `exp:${e.id}`)] as ItemRef[];
export function PlacePicker({ onAdd, taken, near, kinds }: { onAdd: (r: ItemRef) => void; taken: string[]; near?: string[]; kinds?: string[] }) {
  const [q, setQ] = useState("");
  const hits = useMemo(() => EVERY.filter((r) => !taken.includes(r) && (!kinds || kinds.includes(r.split(":")[0]))).map((r) => resolve(r)!).filter((r) => (q.trim() ? has(`${r.title} ${r.sub} ${r.dest.name} ${KIND_LABEL[r.kind]}`, q) : near?.length ? near.includes(r.dest.id) : true)).slice(0, q.trim() ? 10 : 8), [q, taken, near, kinds]);
  return <div><Field label="Find a place"><input type="search" className="field" placeholder="Name, city or country" value={q} onChange={(e) => setQ(e.target.value)} /></Field>
    <ul className="mt-3 divide-y divide-line border-y border-line">{hits.map((r) => <li key={r.ref} className="flex items-center justify-between gap-4 py-2"><span>{r.title}<span className="block text-sm text-mute-deep">{KIND_LABEL[r.kind]}, {r.kind === "dest" ? r.sub : r.dest.name}</span></span><button type="button" className="btn btn-line btn-sm" aria-label={`Add ${r.title}`} onClick={() => onAdd(r.ref)}>Add</button></li>)}{!hits.length && <li className="py-4 text-mute-deep">No matching places left to add.</li>}</ul></div>;
}
function One({ c }: { c: MyCollection }) {
  const [name, setName] = useState<string | null>(null), [pick, setPick] = useState(false), [del, setDel] = useState(false);
  const save = () => { if (name?.trim()) editCollection(c.id, (x) => ({ ...x, name: name.trim() })); setName(null); };
  return (
    <section className="border-t border-ink pt-5">
      <div className="flex flex-wrap items-center gap-3">
        {name === null ? <h3 className="t-h3 mr-auto">{c.name}</h3> : <form className="mr-auto flex gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}><input autoFocus aria-label="Collection name" className="field" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /><button className="btn btn-solid btn-sm">Save name</button></form>}
        {name === null && <button type="button" className="link px-1 py-2" onClick={() => setName(c.name)}>Rename</button>}<button type="button" className="link px-1 py-2" onClick={() => setPick(true)}>Add places</button><button type="button" className="link px-1 py-2" onClick={() => setDel(true)}>Delete</button>
      </div>
      {c.items.length ? <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">{c.items.map((i) => <RefCard key={i} item={i}><button type="button" className="link mt-1 py-1 text-[.94rem]" aria-label={`Remove ${resolve(i)?.title} from ${c.name}`} onClick={() => editCollection(c.id, (x) => ({ ...x, items: x.items.filter((y) => y !== i) }))}>Remove</button></RefCard>)}</div> : <p className="mt-4 text-mute-deep">Empty so far. Add places here, or use “Collect” on a stay or destination.</p>}
      <Dialog open={pick} onClose={() => setPick(false)} title={`Add to ${c.name}`}><PlacePicker taken={c.items} onAdd={(r) => editCollection(c.id, (x) => ({ ...x, items: [...x.items, r] }))} /></Dialog>
      <Dialog open={del} onClose={() => setDel(false)} title={`Delete ${c.name}?`}><p>The collection is removed. The places themselves stay in VOYAGE and in your trips.</p><div className="mt-6 flex gap-3"><button type="button" className="btn btn-solid" onClick={() => { removeCollection(c.id); say("Collection deleted."); }}>Delete collection</button><button type="button" className="btn btn-line" onClick={() => setDel(false)}>Keep it</button></div></Dialog>
    </section>
  );
}
export function MyCollections() {
  const { collections } = useStore(), [name, setName] = useState("");
  return (
    <div>
      <form className="mb-10 flex max-w-xl items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { addCollection(name.trim()); setName(""); } }}><Field label="New collection" className="flex-1"><input className="field" value={name} maxLength={60} placeholder="Places with good trains" onChange={(e) => setName(e.target.value)} /></Field><button className="btn btn-solid" disabled={!name.trim()}>Create</button></form>
      {collections.length ? <div className="space-y-14">{collections.map((c) => <One key={c.id} c={c} />)}</div> : <Empty title="No collections of your own yet" action={<Link href="/explore/" className="btn btn-line">Explore destinations</Link>}>Group places however you like: by season, by person, by mood.</Empty>}
    </div>
  );
}
