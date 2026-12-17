"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { TickerTape } from "@/components/layout/TickerTape";
import { Footer } from "@/components/layout/Footer";
import { ConverterWidget } from "@/components/features/ConverterWidget";
import { ApiBanner } from "@/components/features/ApiBanner";
import { ConversionTables } from "@/components/features/ConversionTables";
import { ChartSection } from "@/components/features/ChartSection";
import { LiveCurrencyCharts } from "@/components/features/LiveCurrencyCharts";
import { NewsSection } from "@/components/features/NewsSection";
import { FAQSection } from "@/components/features/FAQSection";
import { currencyService } from "@/services/currency.service";
import { PAIR_STORAGE_KEY, CURRENCIES } from "@/lib/constants";
import { BASE_PATH } from "@/lib/basePath";
import { loggedFetch } from "@/lib/logger";
import { formatTimestamp } from "@/lib/format-time";
import type { ITickerItem } from "@/components/layout/TickerTape";
import type { IFluctuation } from "@/components/features/LiveCurrencyCharts";
import type { ICandle } from "@/lib/rates";

export interface IHomeInitial {
  from: string;
  to: string;
  rate: number | null;
  timestamp: number | null;
  candles: ICandle[];
  cards: Record<string, IFluctuation>;
  ticker: ITickerItem[];
}

// USD is the fixed anchor; the counterpart currency comes from the visitor's
// ipstack location (see the geo effect below). EUR is only a neutral pre-geo /
// US-visitor fallback — the local currency is never hardcoded.
export function HomeClient({ initial }: { initial: IHomeInitial }) {
  // The selected pair is owned here so the converter, tables, chart, hero and
  // news all stay in sync — and clicking a popular-pair card drives everything.
  const [pair, setPair] = useState<{ from: string; to: string }>({
    from: initial.from,
    to: initial.to,
  });
  const [rate, setRate] = useState<number | null>(initial.rate);
  const [timestamp, setTimestamp] = useState<number | null>(initial.timestamp);
  const [amount, setAmount] = useState<string>("1");

  const { from, to } = pair;

  const scrollToId = (id: string) => {
    if (typeof document !== "undefined") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };
  const selectAmount = (value: number) => {
    setAmount(String(value));
    scrollToId("converter");
  };

  // On first load, restore the saved pair — or, if there's none, default the
  // "from" currency to the visitor's location (via ipstack).
  useEffect(() => {
    let active = true;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(PAIR_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (stored) {
      const [f, t] = stored.split("_");
      if (f && t) setPair({ from: f, to: t });
      return;
    }
    (async () => {
      try {
        const res = await loggedFetch("client:GET /api/geo", `${BASE_PATH}/api/geo`);
        const data = (await res.json()) as { currency?: string | null };
        // Check the visitor's local currency against USD. USD stays the base;
        // the counterpart is whatever ipstack resolves (never hardcoded).
        if (
          active &&
          data.currency &&
          CURRENCIES[data.currency] &&
          data.currency !== "USD"
        ) {
          setPair({ from: "USD", to: data.currency });
        }
      } catch {
        // keep the default pair
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Refresh the mid-market rate whenever the pair changes.
  useEffect(() => {
    if (from === to) {
      setRate(1);
      return;
    }
    let active = true;
    (async () => {
      try {
        const data = await currencyService.convert(from, to, "1");
        if (active) {
          setRate(data.info.rate);
          setTimestamp(data.info.timestamp);
        }
      } catch {
        // Never show the previous pair's rate for this one.
        if (active) {
          setRate(null);
          setTimestamp(null);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [from, to]);

  // Apply a pair the USER explicitly chose (and remember it). The geo default
  // deliberately does NOT persist, so detection keeps working on later visits.
  const applyUserPair = (next: { from: string; to: string }) => {
    setPair(next);
    try {
      localStorage.setItem(PAIR_STORAGE_KEY, `${next.from}_${next.to}`);
    } catch {
      // ignore
    }
  };
  const setFrom = (code: string) => applyUserPair({ from: code, to });
  const setTo = (code: string) => applyUserPair({ from, to: code });
  const swap = () => applyUserPair({ from: to, to: from });
  const selectPair = (nextFrom: string, nextTo: string) => {
    applyUserPair({ from: nextFrom, to: nextTo });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <TickerTape items={initial.ticker} />

      <main className="flex-1">
        {/* Hero: flat blue band; the converter card overlaps its bottom edge on wide screens */}
        <section id="top" className="scroll-mt-28 bg-(--color-brand) text-white">
          <div className="mx-auto grid max-w-[1400px] items-start gap-10 px-8 pb-12 pt-12 sm:px-12 lg:grid-cols-[1fr_440px] lg:gap-20 lg:pb-16 lg:pt-20">
            <div className="max-w-xl">
              <h1 className="text-5xl font-bold leading-[1.02] tracking-[-0.02em] md:text-7xl">Currency converter</h1>
              <p className="mt-6 text-lg leading-relaxed text-white/85">
                Convert {CURRENCIES[from]?.name ?? from} to {CURRENCIES[to]?.name ?? to}, or any of 170+ currencies, at
                the latest mid-market rate. Free, and you don&apos;t need an account.
              </p>
              {rate != null && <PageMeta from={from} to={to} rate={rate} timestamp={timestamp} />}
            </div>

            <div id="converter" className="relative z-10 scroll-mt-28 text-(--color-text) lg:-mb-40">
              <ConverterWidget
                from={from}
                to={to}
                amount={amount}
                onAmountChange={setAmount}
                onFromChange={setFrom}
                onToChange={setTo}
                onSwap={swap}
                initial={
                  initial.rate != null && initial.timestamp != null && from === initial.from && to === initial.to
                    ? { rate: initial.rate, timestamp: initial.timestamp }
                    : null
                }
              />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1400px] space-y-16 px-4 py-14 sm:px-6 lg:pt-52">
          <ApiBanner />
          {rate != null && (
            <ConversionTables from={from} to={to} rate={rate} onSelectAmount={selectAmount} />
          )}
          {/* News sits directly under the conversion-rate tables */}
          <NewsSection from={from} to={to} />
          <div id="charts" className="scroll-mt-24">
            <ChartSection
              from={from}
              to={to}
              rate={rate}
              timestamp={timestamp}
              initialCandles={{ pair: `${initial.from}-${initial.to}`, candles: initial.candles }}
            />
          </div>
          <LiveCurrencyCharts
            from={from}
            activeTo={to}
            onSelectPair={selectPair}
            initial={from === initial.from ? initial.cards : undefined}
          />
          <FAQSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}

function PageMeta({
  from,
  to,
  rate,
  timestamp,
}: {
  from: string;
  to: string;
  rate: number;
  timestamp: number | null;
}) {
  return (
    <div className="mt-10 border-t border-white/25 pt-6">
      <p className="text-3xl font-semibold tabular md:text-4xl">
        1 {from} = {rate.toFixed(4)} {to}
      </p>
      <p className="mt-2 text-sm text-white/80">
        Mid-market rate{timestamp ? ` on ${formatTimestamp(timestamp)}` : ""}, refreshed every 30 minutes from the
        Exchangerates API. It&apos;s for information, not a quote you can trade at.
      </p>
    </div>
  );
}
