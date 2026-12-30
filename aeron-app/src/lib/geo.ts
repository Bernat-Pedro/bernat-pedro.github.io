/** Great-circle helpers. Angles in degrees, distances in kilometres. */
const R = 6371.0088, rad = Math.PI / 180;
export type LL = { lat: number; lon: number };
export function distanceKm(a: LL, b: LL) {
  const x = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
}
export function bearing(a: LL, b: LL) {
  const y = Math.sin((b.lon - a.lon) * rad) * Math.cos(b.lat * rad);
  const x = Math.cos(a.lat * rad) * Math.sin(b.lat * rad) - Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((b.lon - a.lon) * rad);
  return (Math.atan2(y, x) / rad + 360) % 360;
}
/** The point a fraction f (0 to 1) of the way along the great circle from a to b. */
export function along(a: LL, b: LL, f: number): LL {
  const d = distanceKm(a, b) / R;
  if (d < 1e-9) return a;
  const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
  const x = A * Math.cos(a.lat * rad) * Math.cos(a.lon * rad) + B * Math.cos(b.lat * rad) * Math.cos(b.lon * rad);
  const y = A * Math.cos(a.lat * rad) * Math.sin(a.lon * rad) + B * Math.cos(b.lat * rad) * Math.sin(b.lon * rad);
  const z = A * Math.sin(a.lat * rad) + B * Math.sin(b.lat * rad);
  return { lat: Math.atan2(z, Math.hypot(x, y)) / rad, lon: Math.atan2(y, x) / rad };
}
/** Line coordinates [lon, lat]. Longitudes keep counting past 180 so a Pacific route is not drawn around the world. */
export function arc(a: LL, b: LL, steps = 64): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const p = along(a, b, i / steps);
    let lon = p.lon;
    const last = out[out.length - 1];
    if (last) while (lon - last[0] > 180) lon -= 360;
    if (last) while (lon - last[0] < -180) lon += 360;
    out.push([lon, p.lat]);
  }
  return out;
}
export const compass = (deg: number) => ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round((((deg % 360) + 360) % 360) / 45) % 8];
