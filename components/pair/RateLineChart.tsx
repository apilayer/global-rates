import type { ISeriesPoint } from "@/lib/rates";
import { fmtRate } from "@/lib/pair-content";

const W = 800;
const H = 240;
const PAD = 12;

const label = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** 30-day line chart rendered on the server as plain SVG, so it shows without JavaScript. */
export function RateLineChart({ series, from, to }: { series: ISeriesPoint[]; from: string; to: string }) {
  if (series.length < 2) {
    return (
      <div className="grid h-[240px] place-items-center rounded-xl border border-(--color-border) bg-(--color-bg) text-sm text-(--color-text-muted)">
        Chart data is unavailable right now.
      </div>
    );
  }

  const rates = series.map((p) => p.rate);
  const lo = Math.min(...rates);
  const hi = Math.max(...rates);
  const span = hi - lo || hi * 0.01 || 1;
  const min = lo - span * 0.1;
  const max = hi + span * 0.1;
  const x = (i: number) => PAD + (i / (series.length - 1)) * (W - PAD * 2);
  const y = (v: number) => PAD + (1 - (v - min) / (max - min)) * (H - PAD * 2);
  const line = series.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.rate).toFixed(1)}`).join(" ");
  const area = `${line} L${x(series.length - 1).toFixed(1)},${H - PAD} L${x(0).toFixed(1)},${H - PAD} Z`;
  const up = rates[rates.length - 1] >= rates[0];
  const color = up ? "var(--color-up)" : "var(--color-down)";
  const ticks = [0, Math.floor((series.length - 1) / 2), series.length - 1];

  return (
    <figure className="rounded-xl border border-(--color-border) bg-(--color-bg) p-4">
      <div className="flex">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-[200px] w-full md:h-[260px]"
          role="img"
          aria-label={`${from} to ${to} daily rate from ${series[0].date} to ${series[series.length - 1].date}: low ${fmtRate(lo)}, high ${fmtRate(hi)}`}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <line
              key={t}
              x1={0}
              x2={W}
              y1={PAD + t * (H - PAD * 2)}
              y2={PAD + t * (H - PAD * 2)}
              stroke="var(--color-border)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              opacity={0.5}
            />
          ))}
          <path d={area} fill={color} opacity={0.08} />
          <path d={line} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <div className="ml-2 flex w-16 shrink-0 flex-col justify-between py-1 text-right text-[10px] tabular text-(--color-text-muted)">
          <span>{fmtRate(max)}</span>
          <span>{fmtRate((max + min) / 2)}</span>
          <span>{fmtRate(min)}</span>
        </div>
      </div>
      <div className="mr-18 mt-2 flex justify-between text-[11px] text-(--color-text-muted)">
        {ticks.map((i) => (
          <span key={i}>{label(series[i].date)}</span>
        ))}
      </div>
    </figure>
  );
}
