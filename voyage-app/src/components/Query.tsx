"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
function Reader({ onQuery }: { onQuery: (q: URLSearchParams) => void }) {
  const sp = useSearchParams(), cb = useRef(onQuery), s = sp.toString();
  cb.current = onQuery;
  useEffect(() => { cb.current(new URLSearchParams(s)); }, [s]);
  return null;
}
/** Reads the address without giving up static HTML for the rest of the page. */
export const OnQuery = (p: { onQuery: (q: URLSearchParams) => void }) => <Suspense fallback={null}><Reader {...p} /></Suspense>;
export function writeQuery(o: Record<string, string>) {
  const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v)).toString();
  history.replaceState(history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
}
