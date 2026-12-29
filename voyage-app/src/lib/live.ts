"use client";
import { useEffect, useState } from "react";

type Load<T> = { state: "loading" } | { state: "ok"; data: T } | { state: "error" };
const cache = new Map<string, Promise<unknown>>();
async function getJson<T>(url: string): Promise<T> {
  if (!cache.has(url)) cache.set(url, fetch(url, { signal: AbortSignal.timeout(9000) }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { cache.delete(url); throw e; }));
  return cache.get(url) as Promise<T>;
}
function useJson<T>(url: string): Load<T> {
  const [v, setV] = useState<Load<T>>({ state: "loading" });
  useEffect(() => {
    let on = true;
    getJson<T>(url).then((data) => on && setV({ state: "ok", data }), () => on && setV({ state: "error" }));
    return () => { on = false; };
  }, [url]);
  return v;
}

type Weather = { current: { temperature_2m: number; weather_code: number; wind_speed_10m: number }; daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: (number | null)[] } };
export const useWeather = (lat: number, lng: number) =>
  useJson<Weather>(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=5&timezone=auto`);
export const weatherText = (c: number) => (c === 0 ? "Clear" : c <= 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorms");

export type Rates = { date: string; rates: Record<string, number> };
export const useRates = () => useJson<Rates>("https://api.frankfurter.dev/v1/latest?base=EUR");

const nf = new Map<string, Intl.NumberFormat>();
export function money(n: number, currency = "EUR") {
  if (!nf.has(currency)) nf.set(currency, new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }));
  return nf.get(currency)!.format(Math.round(n) || 0);
}
