"use client";
import { useState } from "react";
import { accountsOn, supabase } from "@/lib/supabase";
import { say } from "@/lib/store";
import { emailOk } from "./Newsletter";
import { Field } from "./ui";
const TOPICS = ["A correction to a guide", "A place we should know", "Photography and credits", "Press", "Something else"];
export function ContactForm() {
  const [v, setV] = useState({ name: "", email: "", topic: TOPICS[0], message: "" }), [err, setErr] = useState<Record<string, string>>({}), [state, setState] = useState<"idle" | "busy" | "sent" | "off">("idle");
  const put = (p: Partial<typeof v>) => setV({ ...v, ...p });
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); const x: Record<string, string> = {};
    if (!v.name.trim()) x.name = "Tell us your name."; if (!emailOk(v.email)) x.email = "Enter a full email address so we can reply."; if (v.message.trim().length < 10) x.message = "Write a little more so we can help.";
    setErr(x); if (Object.keys(x).length) return; if (!accountsOn()) return setState("off");
    setState("busy");
    try { const { error } = await (await supabase()).from("messages").insert({ name: v.name.trim(), email: v.email.trim(), topic: v.topic, message: v.message.trim() }); if (error) throw error; setState("sent"); }
    catch { setState("idle"); setErr({ form: "Your message was not sent. Check your connection and try again." }); }
  };
  if (state === "sent") return <p role="status" className="lead">Thank you, {v.name.trim()}. Your message has reached us.</p>;
  if (state === "off") return <div role="status" className="bg-white p-6"><h2 className="t-h3">Your message was not sent</h2><p className="mt-3">This form is not connected to an inbox yet. Copy your text so that it is not lost.</p><button type="button" className="btn btn-solid mt-5" onClick={async () => { try { await navigator.clipboard.writeText(`${v.topic}\n\n${v.message}`); say("Message copied."); } catch { say("Select the text in the form and copy it by hand."); } }}>Copy my message</button><button type="button" className="link ml-5 min-h-11" onClick={() => setState("idle")}>Back to the form</button></div>;
  return <form noValidate onSubmit={send} className="grid gap-5"><div className="grid gap-5 sm:grid-cols-2"><Field label="Name" error={err.name}><input className="field" autoComplete="name" maxLength={80} value={v.name} onChange={(e) => put({ name: e.target.value })} /></Field><Field label="Email" error={err.email}><input type="email" autoComplete="email" className="field" maxLength={200} value={v.email} onChange={(e) => put({ email: e.target.value })} /></Field></div>
    <Field label="Subject"><select className="field" value={v.topic} onChange={(e) => put({ topic: e.target.value })}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></Field><Field label="Message" error={err.message}><textarea rows={7} maxLength={4000} className="field" value={v.message} onChange={(e) => put({ message: e.target.value })} /></Field>
    {err.form && <p role="alert" className="font-medium text-alert">{err.form}</p>}<button className="btn btn-solid justify-self-start" disabled={state === "busy"}>{state === "busy" ? "Sending" : "Send message"}</button></form>;
}
