"use client";

import { FC, useEffect } from "react";
import { formatTimestamp } from "@/lib/format-time";
import { cn, formatNumber } from "@/lib/utils";
import { CURRENCIES } from "@/lib/constants";
import { useCurrencyConverter } from "@/hooks/useCurrencyConverter";
import { CurrencyPicker } from "@/components/ui/CurrencyPicker";

interface IConverterWidgetProps {
  from: string;
  to: string;
  amount: string;
  onAmountChange: (value: string) => void;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  onSwap: () => void;
  onRate?: (rate: number | null, timestamp: number | null) => void;
  /** Server-rendered rate for the starting pair. */
  initial?: { rate: number; timestamp: number } | null;
  className?: string;
}

export const ConverterWidget: FC<IConverterWidgetProps> = ({
  from,
  to,
  amount,
  onAmountChange,
  onFromChange,
  onToChange,
  onSwap,
  onRate,
  initial,
  className,
}) => {
  const { result, rate, loading, error, timestamp } = useCurrencyConverter(from, to, amount, initial);

  const fromMeta = CURRENCIES[from];
  const toMeta = CURRENCIES[to];

  // Bubble the live rate up so the page (hero meta, tables, chart) can reuse it.
  useEffect(() => {
    if (onRate && rate != null) onRate(rate, timestamp);
  }, [rate, timestamp, onRate]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      onAmountChange(val);
    }
  };

  const integerPart = rate != null ? Math.floor(rate) : 0;
  const decimalPart = rate != null ? (rate - integerPart).toFixed(6).slice(2) : "";

  return (
    <div className={cn("relative rounded-xl border border-(--color-border) bg-(--color-surface) p-5 card-lift sm:p-6", className)}>
      <Field label="You convert" symbol={fromMeta?.symbol} value={amount} onChange={handleAmountChange}>
        <CurrencyPicker value={from} onChange={onFromChange} label="" />
      </Field>

      <div className="flex items-center justify-between gap-3 py-3">
        <p className="text-sm text-(--color-text-muted) tabular">
          {rate !== null ? (
            <>
              1 {from} = <span className="font-semibold text-(--color-text)">{integerPart}.{decimalPart}</span> {to}
            </>
          ) : (
            "Getting the rate"
          )}
        </p>
        <button
          type="button"
          onClick={onSwap}
          aria-label={`Swap ${from} and ${to}`}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-(--color-border-strong) bg-(--color-surface) text-(--color-text) transition-colors hover:border-(--color-brand) hover:text-(--color-brand) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand)"
        >
          <svg className="h-4 w-4 rotate-90" fill="currentColor" viewBox="0 0 17 17" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="m11.726 1.273 2.387 2.394H.667V5h13.446l-2.386 2.393.94.94 4-4-4-4-.94.94zM.666 12.333l4 4 .94-.94L3.22 13h13.447v-1.333H3.22l2.386-2.394-.94-.94-4 4z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      <Field
        label="You get"
        symbol={toMeta?.symbol}
        value={loading ? "" : result != null ? result.toFixed(2) : ""}
        placeholder={loading ? "…" : "—"}
        readOnly
      >
        <CurrencyPicker value={to} onChange={onToChange} label="" />
      </Field>

      <div className="mt-5 border-t border-(--color-border) pt-4">
        {error ? (
          <p className="text-sm text-(--color-down)">{error}</p>
        ) : result == null ? (
          <p className="text-sm text-(--color-text-muted)">{loading ? "Getting the rate" : "Enter an amount to convert."}</p>
        ) : (
          <p className="text-lg font-semibold text-(--color-text) tabular">
            {formatNumber(Number(amount) || 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {from} ={" "}
            {formatNumber(result, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {to}
          </p>
        )}
        <TimestampLine timestamp={timestamp} />
      </div>

      <a
        href="#charts"
        className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-(--color-brand) px-6 text-base font-semibold text-white transition-colors hover:bg-(--color-brand-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand)"
      >
        See how {from} to {to} has moved
      </a>
    </div>
  );
};

interface IFieldProps {
  label: string;
  symbol?: string;
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  readOnly?: boolean;
  children: React.ReactNode;
}

function Field({
  label,
  symbol,
  value,
  onChange,
  placeholder,
  readOnly,
  children,
}: IFieldProps) {
  return (
    <div className="flex items-stretch rounded-lg border border-(--color-border-strong) bg-(--color-surface) transition-colors focus-within:border-(--color-brand) focus-within:ring-1 focus-within:ring-(--color-brand)">
      <div className="min-w-0 flex-1 px-4 py-3">
        <span className="block whitespace-nowrap text-sm font-medium text-(--color-text-muted)">
          {label}
        </span>
        <div className="mt-0.5 flex items-center text-3xl font-bold tracking-tight text-(--color-text)">
          {symbol && <span className="mr-1 shrink-0">{symbol}</span>}
          <input
            className="w-full min-w-0 border-none bg-transparent p-0 text-(--color-text) tabular placeholder:text-(--color-text-dim) focus:outline-none"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label={label}
            value={value}
            placeholder={placeholder}
            onChange={onChange}
            readOnly={readOnly}
          />
        </div>
      </div>
      <div className="flex items-center border-l border-(--color-border) px-3">
        {children}
      </div>
    </div>
  );
}

function TimestampLine({ timestamp }: { timestamp: number | null }) {
  return (
    <p className="mt-1 text-xs text-(--color-text-muted)">
      {timestamp ? `Mid-market rate on ${formatTimestamp(timestamp)}` : "Mid-market rate"}
    </p>
  );
}
