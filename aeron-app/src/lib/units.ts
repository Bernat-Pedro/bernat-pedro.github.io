export type System = "metric" | "imperial";
export type Quantity = "length" | "runway" | "elevation" | "distance" | "mass" | "speed" | "altitude" | "climb";
const FT = 0.3048, MI = 1.609344, LB = 0.45359237, KT = 1.852;
const n = (v: number, d = 0) => v.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
/**
 * Formats a stored value. Stored units: length m, runway ft, elevation ft, distance km, mass kg, speed kt, altitude ft, climb ft/min.
 * Returns null when the source has no value, so the caller has to say so.
 */
export function format(q: Quantity, v: number | null | undefined, s: System): string | null {
  if (v == null || !Number.isFinite(v)) return null;
  const m = s === "metric";
  switch (q) {
    case "length": return m ? `${n(v, 1)} m` : `${n(v / FT, 1)} ft`;
    case "runway": case "elevation": return m ? `${n(v * FT)} m` : `${n(v)} ft`;
    case "distance": return m ? `${n(v)} km` : `${n(v / MI)} mi`;
    case "mass": return m ? `${n(v)} kg` : `${n(v / LB)} lb`;
    case "speed": return m ? `${n(v * KT)} km/h` : `${n(v)} kt`;
    case "altitude": return m ? `${n(v * FT)} m` : `${n(v)} ft`;
    case "climb": return m ? `${n(v * FT / 60, 1)} m/s` : `${n(v)} ft/min`;
  }
}
export const mToFt = (m: number) => m / FT;
export function dateText(iso: string | null) {
  if (!iso) return null;
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
export function ago(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s} s ago` : s < 3600 ? `${Math.floor(s / 60)} min ago` : `${Math.floor(s / 3600)} h ago`;
}
export function duration(hours: number) {
  const m = Math.round(hours * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
}
