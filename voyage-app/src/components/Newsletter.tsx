"use client";
import { useState } from "react";
import { accountsOn, supabase } from "@/lib/supabase";
import { cx } from "@/lib/util";

export const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export function Newsletter({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState(""), [state, setState] = useState<"idle" | "busy" | "sent" | "off">("idle"), [err, setErr] = useState("");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) return setErr("Enter a full email address, for example name@example.com.");
    setErr("");
    if (!accountsOn()) return setState("off");
    setState("busy");
    try {
      const { error } = await (await supabase()).from("subscribers").insert({ email: email.trim().toLowerCase() });
      // 23505 means the address is already on the list, which is the result the reader wanted.
      if (error && error.code !== "23505") throw error;
      setState("sent");
    } catch { setState("idle"); setErr("Your address was not saved. Check your connection and try again."); }
  };
  if (state === "sent") return <p role="status" className="lead">You are on the list. The next letter will go to <strong>{email.trim()}</strong>.</p>;
  if (state === "off") return <p role="status" className="lead">That address looks right, but the letter has not launched yet, so nothing was stored or sent. Until then, everything is in the journal.</p>;
  return (
    <form noValidate onSubmit={send}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1"><span className="sr-only">Email address</span><input type="email" autoComplete="email" className="field" placeholder="Email address" value={email} aria-invalid={!!err} onChange={(e) => setEmail(e.target.value)} /></label>
        <button className={cx("btn", dark ? "btn-light" : "btn-solid")} disabled={state === "busy"}>{state === "busy" ? "Subscribing" : "Subscribe"}</button>
      </div>
      {err && <p role="alert" className={cx("mt-2 font-medium", dark ? "text-white" : "text-alert")}>{err}</p>}
    </form>
  );
}
