"use client";

import { FC } from "react";
import { ApiLayerLogo } from "@/components/ui/ApiLayerLogo";
import { signupUrl } from "@/lib/site";

/** Inline product wordmark for the Exchange Rates Data API, in white. */
function ExchangeRatesApiWordmark() {
  return (
    <span className="inline-flex items-center gap-1.5 leading-none text-white">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 8h13l-3-3" />
        <path d="M20 16H7l3 3" />
      </svg>
      <span className="text-sm font-bold tracking-tight">exchangeratesapi</span>
    </span>
  );
}

export const ApiBanner: FC = () => {
  return (
    <section className="w-full">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex flex-col gap-6 rounded-xl bg-(--color-navy) p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <ExchangeRatesApiWordmark />
              <span className="h-4 w-px bg-white/25" aria-hidden="true" />
              <ApiLayerLogo size={16} invert />
            </div>
            <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              Put these rates in your own app
            </h2>
            <p className="mt-2 text-base text-white/75">
              The Exchangerates API behind this converter covers 170+ currencies with 25 years of history. The free
              plan includes 100 requests a month.
            </p>
          </div>
          <a
            href={signupUrl("banner")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-(--color-brand) px-6 text-base font-semibold text-white transition-colors hover:bg-(--color-brand-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Get a free API key
          </a>
        </div>
      </div>
    </section>
  );
};
