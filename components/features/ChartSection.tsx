"use client";

import { FC, useEffect, useMemo, useState } from "react";
import { formatNumber } from "@/lib/utils";
import { BASE_PATH } from "@/lib/basePath";
import Link from "next/link";
import { formatTimestamp } from "@/lib/format-time";
import { hasPairPage, pairPath } from "@/lib/pairs";

interface IChartSectionProps {
  from: string;
  to: string;
  rate: number | null;
  /** Unix seconds when the provider published `rate`. */
  timestamp: number | null;
  /** Server-rendered 12-month candles for the starting pair. */
  initialCandles?: { pair: string; candles: ICandle[] } | null;
}

interface ICandle {
  open: number;
  high: number;
  low: number;
  close: number;
}

export const ChartSection: FC<IChartSectionProps> = ({ from, to, rate, timestamp, initialCandles }) => {
  return (
    <section className="w-full">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-4 md:p-6">
          <div className="mb-4 flex flex-col justify-between gap-2 md:mb-6 md:flex-row md:items-center">
            <div>
              <h3 className="text-3xl font-bold tracking-[-0.01em] text-(--color-text)">
                {from} to {to} chart
              </h3>
              <p className="text-sm text-(--color-text-muted)">
                12 months of daily mid-market rates.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded-md bg-(--color-brand) px-3 py-1.5 text-xs font-semibold text-white shadow-(--color-brand)/20 transition-colors hover:bg-(--color-brand-hover)">
                Track rate
              </button>
              {hasPairPage(from, to) && (
                <Link
                  href={pairPath(from, to)}
                  className="rounded-md border border-(--color-border) bg-(--color-surface-2) px-3 py-1.5 text-xs font-semibold text-(--color-text) transition-colors hover:bg-(--color-surface-3) hover:text-(--color-brand)"
                >
                  {from} to {to} page
                </Link>
              )}
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2 md:gap-3">
            {rate != null && (
              <p className="text-lg font-semibold text-(--color-text) md:text-2xl">
                1 {from} = {formatNumber(rate, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} {to}
              </p>
            )}
            {timestamp && (
              <p className="text-sm text-(--color-text-muted)">As of {formatTimestamp(timestamp)}</p>
            )}
          </div>

          {/* Candlestick chart */}
          <CandlestickChart from={from} to={to} initial={initialCandles?.pair === `${from}-${to}` ? initialCandles.candles : null} timestamp={timestamp} />
        </div>
      </div>
    </section>
  );
};

const VW = 800;
const VH = 260;
const PAD_TOP = 14;
const PAD_BOTTOM = 14;

function CandlestickChart({
  from,
  to,
  initial,
  timestamp,
}: {
  from: string;
  to: string;
  initial: ICandle[] | null;
  timestamp: number | null;
}) {
  // Real OHLC candles from the Exchange Rates Data API timeseries endpoint: the server renders the
  // starting pair, and other pairs are fetched when picked. No made-up candles while loading.
  const [fetched, setFetched] = useState<{ pair: string; candles: ICandle[] } | null>(null);
  const pair = `${from}-${to}`;

  useEffect(() => {
    if (initial) return;
    let active = true;
    fetch(`${BASE_PATH}/api/timeseries?base=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
      .then((r) => r.json())
      .then((d: { candles?: ICandle[] }) => {
        if (active && Array.isArray(d.candles) && d.candles.length > 0) {
          setFetched({ pair, candles: d.candles });
        }
      })
      .catch(() => {
        /* the chart shows its "unavailable" state */
      });
    return () => {
      active = false;
    };
  }, [from, to, pair, initial]);

  const candles = initial ?? (fetched?.pair === pair ? fetched.candles : []);

  const { min, max } = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const c of candles) {
      if (c.low < lo) lo = c.low;
      if (c.high > hi) hi = c.high;
    }
    const range = hi - lo || hi || 1;
    return { min: lo - range * 0.08, max: hi + range * 0.08 };
  }, [candles]);

  const usableH = VH - PAD_TOP - PAD_BOTTOM;
  const yOf = (v: number) =>
    PAD_TOP + (1 - (v - min) / (max - min)) * usableH;
  const step = VW / candles.length;
  const bodyW = step * 0.58;

  const gridValues = useMemo(() => {
    const lines = 4;
    return Array.from({ length: lines + 1 }, (_, i) => min + ((max - min) * i) / lines);
  }, [min, max]);

  if (candles.length === 0) {
    return (
      <div className="grid h-[260px] w-full place-items-center rounded-xl border border-(--color-border) bg-(--color-bg) text-sm text-(--color-text-muted) md:h-[360px]">
        {fetched === null ? "Loading chart…" : "Chart data is unavailable right now."}
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-(--color-border) bg-(--color-bg) p-4">
      <div className="flex">
        <svg
          className="h-[220px] w-full md:h-[320px]"
          viewBox={`0 0 ${VW} ${VH}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${from} to ${to} candlestick chart`}
        >
          {/* horizontal gridlines */}
          {gridValues.map((v, i) => (
            <line
              key={i}
              x1={0}
              x2={VW}
              y1={yOf(v)}
              y2={yOf(v)}
              stroke="var(--color-border)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              opacity={0.5}
            />
          ))}

          {candles.map((c, i) => {
            const cx = step * i + step / 2;
            const up = c.close >= c.open;
            const color = up ? "var(--color-up)" : "var(--color-down)";
            const bodyTop = yOf(Math.max(c.open, c.close));
            const bodyH = Math.max(Math.abs(yOf(c.open) - yOf(c.close)), 1.5);
            return (
              <g key={i}>
                <line
                  x1={cx}
                  x2={cx}
                  y1={yOf(c.high)}
                  y2={yOf(c.low)}
                  stroke={color}
                  strokeWidth={1.25}
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  x={cx - bodyW / 2}
                  y={bodyTop}
                  width={bodyW}
                  height={bodyH}
                  fill={color}
                  rx={0.5}
                />
              </g>
            );
          })}
        </svg>

        {/* price axis */}
        <div className="ml-2 flex w-14 shrink-0 flex-col justify-between py-[10px] text-right text-[10px] tabular text-(--color-text-muted)">
          {[...gridValues].reverse().map((v, i) => (
            <span key={i}>{formatNumber(v, { maximumFractionDigits: v < 10 ? 4 : 2 })}</span>
          ))}
        </div>
      </div>

      {/* month labels */}
      <MonthLabels timestamp={timestamp} />
    </div>
  );
}

/** Six labels across the 12 months that end at the rate's timestamp (no clock reads, so SSR matches). */
function MonthLabels({ timestamp }: { timestamp: number | null }) {
  if (!timestamp) return null;
  const end = new Date(timestamp * 1000);
  const labels: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - i * 2, 1));
    labels.push(d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }));
  }
  return (
    <div className="mr-16 mt-2 flex justify-between text-[11px] text-(--color-text-muted)">
      {labels.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  );
}
