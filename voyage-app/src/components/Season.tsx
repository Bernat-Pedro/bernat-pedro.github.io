import { MONTHS } from "@/data/destinations";
import { cx, monthsText } from "@/lib/util";

/** The VOYAGE season line: twelve marks, January to December. Tall gold marks are the best months. */
export function SeasonLine({ months, tone = "dark" }: { months: number[]; tone?: "dark" | "light" }) {
  return (
    <span role="img" aria-label={`Best months: ${monthsText(months)}`} className="inline-flex h-4 items-end gap-[3px]">
      {MONTHS.map((m, i) => <span key={m} className={cx("w-[3px]", months.includes(i + 1) ? "h-4 bg-gold" : cx("h-[7px]", tone === "light" ? "bg-white/55" : "bg-[#bdb8ac]"))} />)}
    </span>
  );
}
export function SeasonChart({ months, highs }: { months: number[]; highs: number[] }) {
  const lo = Math.min(...highs, 0), hi = Math.max(...highs);
  return (
    <figure>
      <div className="flex h-44 items-end gap-1 sm:gap-2" role="img" aria-label={`Average daytime highs. ${MONTHS.map((m, i) => `${m} ${highs[i]} degrees${months.includes(i + 1) ? ", recommended" : ""}`).join("; ")}.`}>
        {highs.map((t, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-end text-center">
            <span className="mb-1 text-[.8rem] tabular-nums">{t}°</span>
            <span className={cx("block w-full", months.includes(i + 1) ? "bg-gold" : "bg-[#d3cdbf]")} style={{ height: `${12 + ((t - lo) / (hi - lo || 1)) * 62}%` }} />
            <span className="mt-1.5 text-[.8rem] text-mute-deep">{MONTHS[i].slice(0, 1)}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-sm text-mute-deep">Approximate average daytime highs in °C. Gold marks the months we recommend.</figcaption>
    </figure>
  );
}
