/** The one place that decides which freshness label a dataset may carry. */
export const FRESHNESS = {
  LIVE: { label: "Live", tone: "ok", means: "Position reported by a receiver network within the last 60 seconds." },
  DELAYED: { label: "Delayed", tone: "warn", means: "Real position, but more than 60 seconds old." },
  CACHED: { label: "Cached", tone: "warn", means: "Real position kept from the last successful update, because the provider is not answering now." },
  HISTORICAL: { label: "Historical", tone: "idle", means: "A record of the past. It does not describe today." },
  DEMONSTRATION: { label: "Demonstration", tone: "demo", means: "Simulated by AERON. These are not real flights." },
} as const;
export type Freshness = keyof typeof FRESHNESS;
export const LIVE_LIMIT_MS = 60_000;
export function classify(o: { simulated: boolean; positionTime: number; now: number; providerOk: boolean }): Freshness {
  if (o.simulated) return "DEMONSTRATION";
  if (!o.providerOk) return "CACHED";
  return o.now - o.positionTime <= LIVE_LIMIT_MS ? "LIVE" : "DELAYED";
}
