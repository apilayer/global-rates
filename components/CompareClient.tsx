"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { TickerTape, type ITickerItem } from "@/components/layout/TickerTape";
import { Footer } from "@/components/layout/Footer";
import { ApiBanner } from "@/components/features/ApiBanner";
import { CurrencyPicker } from "@/components/ui/CurrencyPicker";
import { currencyService } from "@/services/currency.service";
import { CURRENCIES } from "@/lib/constants";
import { buildQuotes } from "@/lib/providers";
import { formatNumber } from "@/lib/utils";

export function CompareClient({ tickerItems }: { tickerItems: ITickerItem[] }) {
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("GHS");
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (from === to) {
      setRate(1);
      return;
    }
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const data = await currencyService.convert(from, to, "1");
        if (active) setRate(data.info.rate);
      } catch {
        if (active) setRate(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [from, to]);

  const numericAmount = Number(amount) || 0;
  const quotes = rate ? buildQuotes(rate, numericAmount) : [];
  const midReceived = rate ? numericAmount * rate : 0;
  const fromMeta = CURRENCIES[from];
  const toMeta = CURRENCIES[to];

  const handleAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (v === "" || /^\d*\.?\d*$/.test(v)) setAmount(v);
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <TickerTape items={tickerItems} />

      <main className="flex-1">
        {/* Hero: same flat blue band as the converter and pair pages */}
        <section className="bg-(--color-brand) text-white">
          <div className="mx-auto max-w-[1400px] px-8 pb-12 pt-12 sm:px-12 lg:pb-16 lg:pt-16">
            <h1 className="max-w-3xl text-5xl font-bold leading-[1.04] tracking-[-0.02em] md:text-6xl">
              Compare money transfer rates
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">
              Enter an amount and a currency pair to see the mid-market rate and what each provider would pay out.
            </p>

            <div className="mt-10 rounded-xl bg-(--color-surface) p-5 text-(--color-text) card-lift sm:p-6">
                <div className="grid gap-3 sm:grid-cols-[1.4fr_auto_1fr_auto_1fr]">
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-(--color-text-muted)">
                      You send
                    </span>
                    <div className="flex items-center gap-1 rounded-lg border border-(--color-border-strong) px-4 py-3 text-3xl font-bold tracking-tight text-(--color-text) focus-within:border-(--color-brand) focus-within:ring-1 focus-within:ring-(--color-brand)">
                      <span className="shrink-0 text-(--color-text-muted)">
                        {fromMeta?.symbol}
                      </span>
                      <input
                        value={amount}
                        onChange={handleAmount}
                        inputMode="decimal"
                        aria-label="Amount to send"
                        className="w-full min-w-0 bg-transparent tabular focus:outline-none"
                      />
                    </div>
                  </label>

                  <div className="flex items-end justify-center pb-1">
                    <CurrencyPicker value={from} onChange={setFrom} label="From" />
                  </div>

                  <div className="flex items-end justify-center pb-3">
                    <button
                      type="button"
                      onClick={swap}
                      aria-label="Swap currencies"
                      className="grid size-10 place-items-center rounded-full border border-(--color-border-strong) text-(--color-text) transition-colors hover:border-(--color-brand) hover:text-(--color-brand) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand)"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 17 17">
                        <path
                          fillRule="evenodd"
                          d="m11.726 1.273 2.387 2.394H.667V5h13.446l-2.386 2.393.94.94 4-4-4-4-.94.94zM.666 12.333l4 4 .94-.94L3.22 13h13.447v-1.333H3.22l2.386-2.394-.94-.94-4 4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-end pb-1">
                    <CurrencyPicker value={to} onChange={setTo} label="To" />
                  </div>
                </div>

                <p className="mt-5 text-sm text-(--color-text-muted) tabular">
                  {rate ? (
                    <>
                      Mid-market rate{" "}
                      <span className="font-semibold text-(--color-text)">
                        1 {from} = {formatNumber(rate, { maximumFractionDigits: 6 })} {to}
                      </span>
                      . At that rate you&apos;d get{" "}
                      <span className="font-semibold text-(--color-text)">
                        {formatNumber(midReceived, { maximumFractionDigits: 2 })} {to}
                      </span>
                      , before any provider margin or fee.
                    </>
                  ) : loading ? (
                    "Getting the rate"
                  ) : (
                    "The mid-market rate is unavailable right now."
                  )}
                </p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1400px] space-y-16 px-4 py-14 sm:px-6">
          {/* Comparison table */}
          <section className="px-4 sm:px-6">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.01em] text-(--color-text)">
                  Provider comparison
                </h2>
                <p className="text-sm text-(--color-text-muted)">
                  What you&apos;d receive sending{" "}
                  {formatNumber(numericAmount, { maximumFractionDigits: 2 })} {from} to{" "}
                  {toMeta?.name ?? to}, ranked best first.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-(--color-border) bg-(--color-surface)">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-(--color-surface-2)/70 text-(--color-text-muted)">
                  <tr className="border-b border-(--color-border)">
                    <th className="px-4 py-3 text-left text-xs font-medium">Provider</th>
                    <th className="px-4 py-3 text-right text-xs font-medium">Their rate</th>
                    <th className="px-4 py-3 text-right text-xs font-medium">Fee</th>
                    <th className="px-4 py-3 text-left text-xs font-medium">Transfer time</th>
                    <th className="px-4 py-3 text-right text-xs font-medium">You receive</th>
                    <th className="px-4 py-3 text-right text-xs font-medium">vs lowest</th>
                    <th className="px-4 py-3 text-right text-xs font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--color-border)/60">
                  {quotes.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-(--color-text-muted)">
                        {loading ? "Fetching rate…" : "Enter an amount and pair to compare."}
                      </td>
                    </tr>
                  )}
                  {quotes.map((q) => (
                    <tr
                      key={q.name}
                      className={`transition-colors hover:bg-(--color-surface-2)/50 ${
                        q.isBest ? "bg-(--color-up)/5" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-(--color-text)">{q.name}</span>
                          {q.isBest && (
                            <span className="rounded bg-(--color-up)/15 px-1.5 py-0.5 text-[10px] font-bold text-(--color-up)">
                              Best
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-(--color-text-dim)">{q.tagline}</span>
                      </td>
                      <td className="px-4 py-3 text-right tabular text-(--color-text-muted)">
                        {formatNumber(q.effectiveRate, { maximumFractionDigits: 4 })}
                      </td>
                      <td className="px-4 py-3 text-right tabular text-(--color-text-muted)">
                        {q.fee === 0 ? (
                          <span className="text-(--color-up)">Free</span>
                        ) : (
                          `${formatNumber(q.fee, { maximumFractionDigits: 2 })} ${from}`
                        )}
                      </td>
                      <td className="px-4 py-3 text-left text-(--color-text-muted)">{q.transferTime}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular text-(--color-text)">
                        {formatNumber(q.received, { maximumFractionDigits: 2 })} {to}
                      </td>
                      <td className="px-4 py-3 text-right tabular">
                        {q.savingsVsWorst > 0 ? (
                          <span className="text-(--color-up)">
                            +{formatNumber(q.savingsVsWorst, { maximumFractionDigits: 2 })}
                          </span>
                        ) : (
                          <span className="text-(--color-text-dim)">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={q.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-(--color-border) bg-(--color-surface-2) px-3 py-1.5 text-xs font-semibold text-(--color-text) transition-colors hover:border-(--color-brand) hover:text-(--color-brand)"
                        >
                          Visit
                          <span aria-hidden="true">↗</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-xs text-(--color-text-dim)">
              Mid-market rate comes from the Exchange Rates Data API. Provider
              rates and fees are representative estimates for comparison, not
              live quotes — always confirm the final rate on the provider&apos;s
              own site.
            </p>
          </section>

          <ApiBanner />
        </div>
      </main>

      <Footer />
    </div>
  );
}
