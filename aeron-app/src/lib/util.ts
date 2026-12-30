export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const SITE = `https://bernatpedro.com${BASE}`;
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
export function readStore<T>(k: string, d: T): T { try { const v = localStorage.getItem(`aeron:${k}`); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
export function writeStore(k: string, v: unknown) { try { localStorage.setItem(`aeron:${k}`, JSON.stringify(v)); } catch { /* private browsing: the choice lasts for this page only */ } }
