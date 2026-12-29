"use client";
import { useWeather, weatherText } from "@/lib/live";
import { parseDay } from "@/lib/util";
export function Weather({ lat, lng, name }: { lat: number; lng: number; name: string }) {
  const w = useWeather(lat, lng);
  return (
    <div className="bg-white p-6">
      <h3 className="t-h3">Weather now</h3>
      {w.state === "loading" && <p className="mt-3 text-mute-deep">Checking conditions in {name}</p>}
      {w.state === "error" && <p className="mt-3 text-mute-deep">Live weather could not be loaded. The monthly averages on this page still apply.</p>}
      {w.state === "ok" && <>
        <p className="mt-3"><span className="serif text-[2.6rem] leading-none">{Math.round(w.data.current.temperature_2m)}°C</span><span className="ml-3">{weatherText(w.data.current.weather_code)}, wind {Math.round(w.data.current.wind_speed_10m)} km/h</span></p>
        <table className="mt-4 w-full text-[.94rem]"><caption className="sr-only">Five-day forecast</caption><thead className="sr-only"><tr><th>Day</th><th>High and low</th><th>Chance of rain</th></tr></thead><tbody>{w.data.daily.time.map((d, i) => <tr key={d} className="border-t border-line"><th scope="row" className="py-1.5 text-left font-normal">{i === 0 ? "Today" : parseDay(d).toLocaleDateString("en-GB", { weekday: "long" })}</th><td className="text-right tabular-nums">{Math.round(w.data.daily.temperature_2m_max[i])}° / {Math.round(w.data.daily.temperature_2m_min[i])}°</td><td className="pl-3 text-right tabular-nums text-mute-deep">{w.data.daily.precipitation_probability_max[i] ?? "–"}% rain</td></tr>)}</tbody></table>
        <p className="mt-3 text-sm text-mute-deep">Live data from <a className="link" href="https://open-meteo.com/">Open-Meteo</a></p>
      </>}
    </div>
  );
}
