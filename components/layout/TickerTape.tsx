import { FC } from "react";
import Link from "next/link";
import { formatNumber } from "@/lib/utils";
import { hasPairPage, pairPath } from "@/lib/pairs";

export interface ITickerItem {
  from: string;
  to: string;
  /** 1 `from` in `to`; null when rates are unavailable. */
  rate: number | null;
  /** Percentage move over the last day; null when unknown. */
  change: number | null;
}

function TickerPill({ item }: { item: ITickerItem }) {
  const up = item.change != null && item.change >= 0;
  const body = (
    <>
      <span className="font-semibold text-(--color-text)">
        {item.from}/{item.to}
      </span>
      {item.rate != null && (
        <span className="tabular text-(--color-text-muted)">
          {formatNumber(item.rate, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
        </span>
      )}
      {item.change != null && (
        <span className={`tabular font-medium ${up ? "text-(--color-up)" : "text-(--color-down)"}`}>
          {up ? "▲" : "▼"} {Math.abs(item.change).toFixed(2)}%
        </span>
      )}
    </>
  );
  const className = "group flex shrink-0 items-center gap-2 text-xs transition-opacity hover:opacity-80";
  return hasPairPage(item.from, item.to) ? (
    <Link href={pairPath(item.from, item.to)} className={className}>
      {body}
    </Link>
  ) : (
    <span className={className}>{body}</span>
  );
}

/** Scrolling strip of pairs with their latest rate and 1-day move. The rates come from the server. */
export const TickerTape: FC<{ items: ITickerItem[] }> = ({ items }) => {
  if (items.length === 0) return null;
  const track = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-b border-(--color-border) bg-(--color-surface) py-1">
      <div className="absolute left-0 top-0 bottom-0 z-10 w-8 bg-gradient-to-r from-(--color-surface) to-transparent" />
      <div className="absolute right-0 top-0 bottom-0 z-10 w-8 bg-gradient-to-l from-(--color-surface) to-transparent" />
      <div className="marquee-track flex w-max gap-6 py-1.5 px-4">
        {track.map((item, i) => (
          // The second copy only exists for the seamless loop; hide it from screen readers and crawlers' link counts.
          <div key={`${item.from}${item.to}-${i}`} aria-hidden={i >= items.length || undefined}>
            <TickerPill item={item} />
          </div>
        ))}
      </div>
    </div>
  );
};
