import aircraftJson from "@/data/aircraft.json";
import airlinesJson from "@/data/airlines.json";
import countriesJson from "@/data/countries.json";
import type { Aircraft, Airline } from "./types";
export const aircraft = aircraftJson as unknown as Aircraft[];
export const airlines = airlinesJson as unknown as Airline[];
const countries = countriesJson as unknown as Record<string, [string, string]>;
export const country = (cc: string) => countries[cc]?.[0] ?? cc;
export const continent = (cc: string) => countries[cc]?.[1] ?? "";
export const countryList = Object.entries(countries).map(([cc, [name]]) => ({ cc, name })).sort((a, b) => a.name.localeCompare(b.name));
export const aircraftById = (id: string) => aircraft.find((a) => a.id === id);
export const aircraftByType = (icao: string | null) => (icao ? aircraft.find((a) => a.icao.includes(icao)) : undefined);
export const airlineByIcao = (c: string) => airlines.find((a) => a.icao === c);
/** Airline callsigns are three letters then the flight. Private aircraft use their registration, which this rejects. */
export const airlineOfCallsign = (cs: string | null) => (cs && /^[A-Z]{3}\d/.test(cs) ? airlineByIcao(cs.slice(0, 3)) : undefined);
export const CATEGORY: Record<Aircraft["category"], string> = { Commercial: "Commercial", Regional: "Regional", Business: "Business", Cargo: "Cargo", General: "General aviation", Helicopter: "Helicopter", Military: "Military" };
export const engineText = (a: Aircraft) => a.engine.model ? `${a.engine.count ?? ""} × ${[a.engine.maker, a.engine.model].filter(Boolean).join(" ")}` : a.engine.count ? `${a.engine.count} (model not recorded)` : null;
