/**
 * Server-side exchange rate data, so pages ship real numbers in their HTML instead of filling them in
 * with JavaScript. Every request goes through Next's fetch cache, so all pages and visitors share one
 * upstream call per endpoint per revalidate window. Only import this from server components and route
 * handlers: it reads the API key.
 */

import { loggedFetch } from "./logger";

const API_BASE_URL = process.env.EXCHANGERATES_API_BASE_URL || "http://api.exchangeratesapi.io/v1";
const API_KEY = process.env.EXCHANGERATES_API_KEY || "";

/** How long a fetched rate table is reused. Pages revalidate on the same clock. */
export const LATEST_TTL = 1800; // 30 minutes
const SERIES_TTL = 6 * 3600; // 6 hours: daily points only change once a day
const CHANGE_TTL = 3600;

export interface IRateTable {
  /** Unix seconds when the provider published these rates. */
  timestamp: number;
  /** EUR-based rates, EUR included as 1. */
  rates: Record<string, number>;
}

export interface ISeriesPoint {
  date: string;
  rate: number;
}

export interface ICandle {
  open: number;
  high: number;
  low: number;
  close: number;
}

async function call<T>(path: string, params: Record<string, string>, revalidate: number): Promise<T | null> {
  if (!API_KEY) return null;
  const qs = new URLSearchParams({ access_key: API_KEY, ...params });
  try {
    const res = await loggedFetch(`upstream:exchangerates-${path}`, `${API_BASE_URL}/${path}?${qs}`, { next: { revalidate } });
    const data = (await res.json()) as T & { success?: boolean };
    return data.success ? data : null;
  } catch {
    return null;
  }
}

const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return isoDate(d);
};

/** The latest EUR-based table for every currency (one request covers every pair). */
export async function getLatest(): Promise<IRateTable | null> {
  const data = await call<{ timestamp: number; rates: Record<string, number> }>("latest", {}, LATEST_TTL);
  if (!data) return null;
  return { timestamp: data.timestamp, rates: { ...data.rates, EUR: 1 } };
}

/** 1 `from` in `to`, computed from a EUR-based table. */
export function crossRate(table: Pick<IRateTable, "rates">, from: string, to: string): number | null {
  const f = table.rates[from];
  const t = table.rates[to];
  if (!f || !t) return null;
  return t / f;
}

/** Daily `from`→`to` rates for the last `days` days, oldest first. */
export async function getSeries(from: string, to: string, days: number): Promise<ISeriesPoint[]> {
  if (from === to) return [];
  const data = await call<{ rates: Record<string, Record<string, number>> }>(
    "timeseries",
    { base: from, symbols: to, start_date: daysAgo(days), end_date: daysAgo(0) },
    SERIES_TTL,
  );
  if (!data) return [];
  return Object.entries(data.rates)
    .map(([date, r]) => ({ date, rate: r[to] }))
    .filter((p) => typeof p.rate === "number")
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Groups a daily series into `count` OHLC candles. */
export function toCandles(series: ISeriesPoint[], count = 30): ICandle[] {
  if (series.length === 0) return [];
  const size = Math.max(1, Math.ceil(series.length / count));
  const out: ICandle[] = [];
  for (let i = 0; i < series.length; i += size) {
    const chunk = series.slice(i, i + size).map((p) => p.rate);
    out.push({ open: chunk[0], close: chunk[chunk.length - 1], high: Math.max(...chunk), low: Math.min(...chunk) });
  }
  return out;
}

/** EUR-based rates at the start and end of the last `days` days, for every currency (one request). */
export async function getChange(days: number): Promise<{ start: Record<string, number>; end: Record<string, number> } | null> {
  const data = await call<{ rates: Record<string, { start_rate: number; end_rate: number }> }>(
    "fluctuation",
    { start_date: daysAgo(days), end_date: daysAgo(0) },
    CHANGE_TTL,
  );
  if (!data) return null;
  const start: Record<string, number> = { EUR: 1 };
  const end: Record<string, number> = { EUR: 1 };
  for (const [code, r] of Object.entries(data.rates)) {
    start[code] = r.start_rate;
    end[code] = r.end_rate;
  }
  return { start, end };
}

/** Percentage move of `from`→`to` between the two tables of `getChange`. */
export function crossChangePct(change: { start: Record<string, number>; end: Record<string, number> }, from: string, to: string): number | null {
  const a = crossRate({ rates: change.start }, from, to);
  const b = crossRate({ rates: change.end }, from, to);
  if (!a || !b) return null;
  return ((b - a) / a) * 100;
}

export { formatTimestamp } from "./format-time";
