// Server-side data for the shared page furniture (ticker, popular-pair cards).
import type { ITickerItem } from "@/components/layout/TickerTape";
import type { IFluctuation } from "@/components/features/LiveCurrencyCharts";
import { POPULAR_PAIRS } from "./constants";
import { crossChangePct, crossRate, getChange, getLatest } from "./rates";

const TICKER_PAIRS: [string, string][] = [
  ["EUR", "USD"],
  ["GBP", "USD"],
  ["USD", "JPY"],
  ["USD", "CAD"],
  ["AUD", "USD"],
  ["USD", "CHF"],
  ["USD", "CNY"],
  ["USD", "ZAR"],
  ["USD", "INR"],
  ["USD", "MXN"],
];

/** Ticker rates with their 1-day move. */
export async function getTickerItems(): Promise<ITickerItem[]> {
  const [latest, change] = await Promise.all([getLatest(), getChange(1)]);
  return TICKER_PAIRS.map(([from, to]) => ({
    from,
    to,
    rate: latest ? crossRate(latest, from, to) : null,
    change: change ? crossChangePct(change, from, to) : null,
  }));
}

/** Rates and 7-day moves for the popular-pair cards, from `from` to each popular currency. */
export async function getPairCards(from: string): Promise<Record<string, IFluctuation>> {
  const [latest, change] = await Promise.all([getLatest(), getChange(7)]);
  const out: Record<string, IFluctuation> = {};
  if (!latest) return out;
  for (const { to } of POPULAR_PAIRS) {
    if (to === from) continue;
    const rate = crossRate(latest, from, to);
    if (rate == null) continue;
    const changePct = change ? crossChangePct(change, from, to) : null;
    out[to] = { rate, changePct, up: (changePct ?? 0) >= 0 };
  }
  return out;
}
