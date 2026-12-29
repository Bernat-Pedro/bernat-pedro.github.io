"use client";
import Link from "next/link";
import { useState } from "react";
import { addTrip, newTrip, tripDays, useReady, useStore } from "@/lib/store";
import { addDays, fmtRange, toDay } from "@/lib/util";
import { BudgetEditor } from "./Budget";
import { Empty, Note, PageHead } from "./ui";
import { OnQuery } from "./Query";
export function BudgetView() {
  const { trips } = useStore(), ready = useReady(), [id, setId] = useState("");
  const t = trips.find((x) => x.id === id) ?? trips[0];
  const start = () => { const s = addDays(toDay(new Date()), 30), n = newTrip({ name: "My travel budget", start: s, end: addDays(s, 6) }); addTrip(n); setId(n.id); };
  return <><OnQuery onQuery={(q) => { const x = q.get("trip"); if (x) setId(x); }} />
    <PageHead title="Travel budget">What the trip should cost, what it has cost so far, and what is left.</PageHead>
    <div className="wrap pb-24">{!ready ? <p role="status">Loading your trips</p> : !t ? <Empty title="Start with a trip or a blank budget" action={<><button type="button" className="btn btn-solid" onClick={start}>Start a blank budget</button><Link className="btn btn-line" href="/planner/?new=1">Plan a trip</Link></>}>Each budget belongs to a trip, so the cost of stays and experiences is added for you.</Empty> : <>
      <div className="mb-8 flex flex-wrap items-end gap-4"><label className="w-full sm:w-80"><span className="label">Trip</span><select className="field" value={t.id} onChange={(e) => setId(e.target.value)}>{trips.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label><p className="pb-3 text-mute-deep">{fmtRange(t.start, t.end)}, {tripDays(t)} days</p><Link className="link pb-3 sm:ml-auto" href={`/planner/?trip=${t.id}`}>Open the itinerary</Link></div>
      <BudgetEditor key={t.id} t={t} /><div className="mt-8"><Note>Stay prices added from VOYAGE are the middle of our estimated range. Replace them with the real price once you book.</Note></div></>}</div></>;
}
