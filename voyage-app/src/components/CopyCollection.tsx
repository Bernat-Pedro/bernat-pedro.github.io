"use client";
import type { ItemRef } from "@/data/collections";
import { addCollection, say } from "@/lib/store";
export const CopyCollection = ({ title, items }: { title: string; items: ItemRef[] }) => <button type="button" className="btn btn-light" onClick={() => { addCollection(title, items); say("Copied to your collections.", "/collections/#mine", "Open"); }}>Copy to my collections</button>;
