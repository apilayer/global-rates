"use client";

import { FC, useEffect, useState } from "react";
import { CURRENCIES, POPULAR_PAIRS } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";
import { BASE_PATH } from "@/lib/basePath";
import { loggedFetch } from "@/lib/logger";
import { hasPairPage, pairPath } from "@/lib/pairs";

interface ILiveCurrencyChartsProps {
  from: string;
  activeTo?: string;
  onSelectPair?: (from: string, to: string) => void;
  /** Server-rendered card data for `from`. */
  initial?: Record<string, IFluctuation>;
}

export interface IFluctuation {
  rate: number;
  /** Weekly move from the API; null when the API had no figure for this pair. */
  changePct: number | null;
  up: boolean;
}

export const LiveCurrencyCharts: FC<ILiveCurrencyChartsProps> = ({
  from,
  activeTo,
  onSelectPair,
  initial,
}) => {
  const pairs = POPULAR_PAIRS.filter((p) => p.to !== from);
  const [fetched, setFetched] = useState<{ from: string; rates: Record<string, IFluctuation> } | null>(null);
  const data = initial ?? (fetched?.from === from ? fetched.rates : {});

  // Real mid-market rates + weekly moves from the fluctuation endpoint.
  useEffect(() => {
    if (initial) return;
    let active = true;
    const symbols = pairs.map((p) => p.to).join(",");
    loggedFetch("client:GET /api/fluctuation", `${BASE_PATH}/api/fluctuation?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(symbols)}`)
      .then((r) => r.json())
      .then((d: { rates?: Record<string, IFluctuation> }) => {
        if (active && d.rates) setFetched({ from, rates: d.rates });
      })
      .catch(() => {
        /* leave cards in their loading state */
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, initial]);

  return (
    <section className="w-full">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h3 className="text-3xl font-bold tracking-[-0.01em] text-(--color-text)">
              More {from} currency charts
            </h3>
            <p className="text-sm text-(--color-text-muted)">
              Mid-market rates and weekly moves for popular currency pairs.
            </p>
          </div>
          <a href="#charts" className="hidden text-sm text-(--color-text-muted) transition-colors hover:text-(--color-brand) sm:inline">
            All currency pairs
          </a>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pairs.map((pair) => {
            const meta = CURRENCIES[pair.to];
            const entry = data[pair.to];
            const isActive = activeTo === pair.to;
            return (
              <PairCard
                key={pair.to}
                href={hasPairPage(from, pair.to) ? pairPath(from, pair.to) : null}
                onSelect={() => onSelectPair?.(from, pair.to)}
                active={isActive}
                className={`group relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-(--color-surface) p-4 text-left transition-colors hover:border-(--color-brand) ${
                  isActive
                    ? "border-(--color-brand) ring-1 ring-(--color-brand)/40"
                    : "border-(--color-border)"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{meta?.flag}</span>
                  <span className="text-sm font-semibold text-(--color-text)">
                    {from}/{pair.to}
                  </span>
                </div>
                <p className="text-sm text-(--color-text-muted)">1 {from} equals</p>
                <p className="text-xl font-semibold text-(--color-text) sm:text-2xl">
                  {entry ? (
                    <>
                      {formatNumber(entry.rate, { minimumFractionDigits: 3, maximumFractionDigits: 6 })} {pair.to}
                    </>
                  ) : (
                    <span className="inline-block h-6 w-24 animate-pulse rounded bg-(--color-surface-2) align-middle" />
                  )}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-(--color-text-muted)">
                    {entry && entry.changePct != null ? (
                      <>
                        <span className={entry.up ? "text-(--color-up)" : "text-(--color-down)"}>
                          {entry.up ? "▲" : "▼"} {Math.abs(entry.changePct).toFixed(2)}%
                        </span>{" "}
                        Weekly
                      </>
                    ) : (
                      <span className="text-(--color-text-dim)">Weekly</span>
                    )}
                  </p>
                  <span className="group flex items-center text-sm font-semibold text-(--color-brand)">
                    Chart
                    <svg
                      className="ml-1 transition-transform duration-200 group-hover:translate-x-0.5"
                      width="1em"
                      height="1em"
                      fill="currentColor"
                      viewBox="0 0 256 256"
                    >
                      <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                    </svg>
                  </span>
                </div>
              </PairCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/** A pair card: a link to the pair's page when it has one, otherwise a button that loads the pair here. */
function PairCard({
  href,
  onSelect,
  active,
  className,
  children,
}: {
  href: string | null;
  onSelect: () => void;
  active: boolean;
  className: string;
  children: React.ReactNode;
}) {
  if (href) {
    return (
      <Link href={href} className={className} aria-current={active ? "page" : undefined}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onSelect} aria-pressed={active} className={className}>
      {children}
    </button>
  );
}
