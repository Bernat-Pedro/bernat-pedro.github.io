export type Photo = { p: string; w: number; h: number; lic: string; by: string };
export type SpecKey = "length" | "span" | "height" | "mtow" | "range" | "seats" | "maxSeats" | "cruiseMach" | "maxMach" | "ceiling";
export type Aircraft = Record<SpecKey, number | null> & {
  id: string; name: string; maker: string; category: "Commercial" | "Regional" | "Business" | "Cargo" | "General" | "Helicopter" | "Military"; era: string; icao: string[]; wiki: string;
  firstFlight: string | null; rangeNote: string | null; engine: { maker: string | null; model: string | null; count: number | null }; engineType: string; photo: Photo | null; desc: string; src: Record<string, "wikipedia" | "openap" | "airbus">;
};
export type Airline = { icao: string; iata: string; name: string; country: string; founded: number | null; hq: string | null; hubs: string[]; alliance: string | null; wd: string; routes2014: number; dest2014: number; top2014: string[]; types2014: [string, number][] };
export type Airport = { iata: string; icao: string | null; name: string; city: string | null; cc: string; region: string | null; lat: number; lon: number; elev: number | null; size: 1 | 2 | 3; runways: number; longest: number | null; tz: string | null; wiki: string | null; links: number };
type Raw = [string, string | null, string, string | null, string, string | null, number, number, number | null, 1 | 2 | 3, number, number | null, string | null, string | null, number];
export const toAirport = (a: Raw): Airport => ({ iata: a[0], icao: a[1], name: a[2], city: a[3], cc: a[4], region: a[5], lat: a[6], lon: a[7], elev: a[8], size: a[9], runways: a[10], longest: a[11], tz: a[12], wiki: a[13], links: a[14] });
/** [low end, high end, length ft, width ft, surface, true heading, low elev, high elev, low lat, low lon, high lat, high lon, lit] */
export type Runway = [string | null, string | null, number | null, number | null, string | null, number | null, number | null, number | null, number | null, number | null, number | null, number | null, 0 | 1];
export type RoutesFile = { airlines: [string, string][]; from: Record<string, Record<string, number[]>> };
export const SIZE = { 3: "Large", 2: "Medium", 1: "Small" } as const;
export const CONTINENT: Record<string, string> = { AF: "Africa", AN: "Antarctica", AS: "Asia", EU: "Europe", NA: "North America", OC: "Oceania", SA: "South America" };
const SURF: [RegExp, string][] = [[/^(PEM|ASP.*CON|CON.*ASP)/i, "Asphalt and concrete"], [/^(ASP|BIT|TAR)/i, "Asphalt"], [/^CON/i, "Concrete"], [/^(GRV|GRAV|GVL|CRUSHED)/i, "Gravel"], [/^(GRS|GRASS|TURF|GRE)/i, "Grass"], [/^(WAT)/i, "Water"], [/^(CLA|LAT|DIRT|EARTH|SAN|COR|ICE|SNOW)/i, "Unpaved"]];
/** Readable surface name. "GRE" is graded earth in ICAO tables, so it is reported as unpaved. */
export const surface = (s: string | null) => (!s || /^UNK/i.test(s) ? null : /^GRE/i.test(s) ? "Unpaved" : (SURF.find(([r]) => r.test(s))?.[1] ?? s.toLowerCase()));
