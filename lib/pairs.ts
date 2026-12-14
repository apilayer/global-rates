import { CURRENCIES } from "./constants";

export interface IPair {
  from: string;
  to: string;
}

/**
 * The pairs that get their own page, in priority order. These are common pairs, not search data;
 * reorder freely. Every pair here is in the sitemap and llms.txt.
 */
export const PRIORITY_PAIRS: IPair[] = [
  { from: "USD", to: "EUR" },
  { from: "USD", to: "GBP" },
  { from: "USD", to: "JPY" },
  { from: "USD", to: "CAD" },
  { from: "USD", to: "AUD" },
  { from: "USD", to: "CHF" },
  { from: "USD", to: "CNY" },
  { from: "USD", to: "ZAR" },
  { from: "EUR", to: "USD" },
  { from: "GBP", to: "USD" },
  { from: "CAD", to: "USD" },
  { from: "AUD", to: "USD" },
  { from: "EUR", to: "GBP" },
  { from: "GBP", to: "EUR" },
  { from: "USD", to: "INR" },
  { from: "GBP", to: "INR" },
  { from: "EUR", to: "INR" },
  { from: "USD", to: "MXN" },
  { from: "USD", to: "PHP" },
  { from: "USD", to: "NGN" },
];

const key = (p: IPair) => `${p.from}-${p.to}`;

/**
 * Every pair with a page: the priority pairs plus the reverse of each, because every pair page links
 * to its reverse and that link must not 404.
 */
export const ALL_PAIRS: IPair[] = (() => {
  const seen = new Set<string>();
  const out: IPair[] = [];
  for (const p of [...PRIORITY_PAIRS, ...PRIORITY_PAIRS.map((p) => ({ from: p.to, to: p.from }))]) {
    if (seen.has(key(p))) continue;
    seen.add(key(p));
    out.push(p);
  }
  return out;
})();

/**
 * Every pair of two different supported currencies has a page. ALL_PAIRS are built ahead of time and listed
 * in the sitemap and llms.txt; any other pair is rendered on its first visit and cached like the rest.
 */
export const hasPairPage = (from: string, to: string) => from !== to && !!CURRENCIES[from] && !!CURRENCIES[to];

/** Every currency is listed to and from these. */
const HUBS = ["USD", "EUR", "GBP"];

/** The most traded currencies (BIS Triennial Survey order); every pair between them is listed. */
const MAJORS = [
  "USD", "EUR", "JPY", "GBP", "CNY", "AUD", "CAD", "CHF", "HKD", "SGD",
  "SEK", "KRW", "NOK", "NZD", "INR", "MXN", "TWD", "ZAR", "BRL", "DKK",
].filter((c) => CURRENCIES[c]);

/**
 * The pairs we tell search engines about (sitemap) and link between: the priority pairs first, then every
 * currency against the hubs, then every pair of majors. Pages outside this list still work; they just
 * aren't listed.
 */
export const LISTED_PAIRS: IPair[] = (() => {
  const codes = Object.keys(CURRENCIES);
  const candidates: IPair[] = [...ALL_PAIRS];
  for (const hub of HUBS) for (const c of codes) candidates.push({ from: hub, to: c }, { from: c, to: hub });
  for (const a of MAJORS) for (const b of MAJORS) candidates.push({ from: a, to: b });
  const seen = new Set<string>();
  return candidates.filter((p) => {
    if (p.from === p.to || seen.has(key(p))) return false;
    seen.add(key(p));
    return true;
  });
})();

/** "usd-to-eur" */
export const pairSlug = (from: string, to: string) => `${from.toLowerCase()}-to-${to.toLowerCase()}`;

/** The path of a pair page, without the base path (next/link adds it). */
export const pairPath = (from: string, to: string) => `/${pairSlug(from, to)}`;

/** "usd-to-eur" → { from: "USD", to: "EUR" } for two different supported currencies, otherwise null. */
export function parsePairSlug(slug: string): IPair | null {
  const m = /^([a-z]{3})-to-([a-z]{3})$/.exec(slug);
  if (!m) return null;
  const from = m[1].toUpperCase();
  const to = m[2].toUpperCase();
  return hasPairPage(from, to) ? { from, to } : null;
}

/**
 * Up to `n` other listed pairs: about half that involve `to` (e.g. EUR to GHS on the USD to GHS page),
 * the rest that start from `from`. Listed order keeps the priority pairs first.
 */
export function relatedPairs(from: string, to: string, n = 5): IPair[] {
  const skip = new Set([`${from}-${to}`, `${to}-${from}`]);
  const pool = LISTED_PAIRS.filter((p) => !skip.has(key(p)));
  const withTo = pool.filter((p) => p.from === to || p.to === to);
  const fromFrom = pool.filter((p) => p.from === from && p.to !== to);
  const out: IPair[] = [];
  const seen = new Set<string>();
  const take = (list: IPair[], max: number) => {
    for (const p of list) {
      if (out.length >= n || max <= 0) break;
      if (seen.has(key(p))) continue;
      seen.add(key(p));
      out.push(p);
      max--;
    }
  };
  take(withTo, Math.ceil(n / 2));
  take(fromFrom, n);
  take(withTo, n);
  return out;
}

export const currencyName = (code: string) => CURRENCIES[code]?.name ?? code;
