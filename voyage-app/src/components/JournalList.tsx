"use client";
import { useState } from "react";
import { articles } from "@/data/journal";
import { cx } from "@/lib/util";
import { ArticleCard } from "./cards";
export function JournalList() {
  const [k, setK] = useState(""), kinds = [...new Set(articles.map((a) => a.kind))];
  const list = k ? articles.filter((a) => a.kind === k) : articles;
  return <>
    <div role="group" aria-label="Section" className="mb-12 flex flex-wrap gap-2 border-t border-line pt-6">{["", ...kinds].map((x) => <button key={x} type="button" aria-pressed={k === x} onClick={() => setK(x)} className={cx("min-h-11 border px-4 text-[.96rem]", k === x ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}>{x || "Everything"}</button>)}</div>
    <h2 className="sr-only">Stories</h2><ArticleCard a={list[0]} lead />
    {list.length > 1 && <div className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{list.slice(1).map((a) => <ArticleCard key={a.id} a={a} />)}</div>}</>;
}
