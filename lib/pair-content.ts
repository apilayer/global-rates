// Everything a pair page says, built once from the rate data so the HTML, the FAQ schema and the .md
// copy carry the same numbers and words. No "live" or "real-time" here: the rates are cached for 30
// minutes, so the pages say when the rate is from instead.
import { formatTimestamp } from "./format-time";
import { currencyName, pairPath, pairSlug, relatedPairs, type IPair } from "./pairs";
import { crossRate, getLatest, getSeries, type ISeriesPoint } from "./rates";
import { SITE_URL } from "./site";

export const QUICK_AMOUNTS = [1, 5, 10, 100, 1000];

export interface IPairStats {
  days: number;
  startDate: string;
  endDate: string;
  start: number;
  end: number;
  changePct: number;
  low: number;
  high: number;
}

export interface IPairContent {
  from: string;
  to: string;
  fromName: string;
  toName: string;
  slug: string;
  url: string;
  title: string;
  h1: string;
  description: string;
  rate: number | null;
  inverse: number | null;
  timestamp: number | null;
  asOf: string | null;
  series: ISeriesPoint[];
  stats: IPairStats | null;
  faqs: { question: string; answer: string }[];
  reverse: IPair;
  related: IPair[];
  api: { freeUrl: string; freeSnippet: string; convertUrl: string };
}

/** Rates get 4 significant decimals below 10 and 2 above, like most rate tables. */
export function fmtRate(n: number): string {
  const digits = n >= 100 ? 2 : n >= 10 ? 3 : 4;
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtAmount(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function statsOf(series: ISeriesPoint[], days: number): IPairStats | null {
  if (series.length < 2) return null;
  const rates = series.map((p) => p.rate);
  const start = rates[0];
  const end = rates[rates.length - 1];
  return {
    days,
    startDate: series[0].date,
    endDate: series[series.length - 1].date,
    start,
    end,
    changePct: ((end - start) / start) * 100,
    low: Math.min(...rates),
    high: Math.max(...rates),
  };
}

/** The request a free key can make for this pair (free keys are EUR-based and HTTP only). */
function apiExamples(from: string, to: string) {
  const symbols = [from, to].filter((c) => c !== "EUR");
  const freeUrl = `http://api.exchangeratesapi.io/v1/latest?access_key=YOUR_ACCESS_KEY&symbols=${symbols.join(",")}`;
  const v = `${from.toLowerCase()}To${to[0]}${to.slice(1).toLowerCase()}`;
  const expr =
    from === "EUR" ? `rates.${to}` : to === "EUR" ? `1 / rates.${from}` : `rates.${to} / rates.${from}`;
  const freeSnippet = [
    `const res = await fetch("${freeUrl}");`,
    `const { rates, timestamp } = await res.json(); // rates are against EUR on the free plan`,
    `const ${v} = ${expr};`,
  ].join("\n");
  const convertUrl = `https://api.exchangeratesapi.io/v1/convert?access_key=YOUR_ACCESS_KEY&from=${from}&to=${to}&amount=100`;
  return { freeUrl, freeSnippet, convertUrl };
}

export async function getPairContent({ from, to }: IPair): Promise<IPairContent> {
  const [latest, series] = await Promise.all([getLatest(), getSeries(from, to, 30)]);
  const rate = latest ? crossRate(latest, from, to) : null;
  const timestamp = latest?.timestamp ?? null;
  const asOf = timestamp ? formatTimestamp(timestamp) : null;
  const asDate = timestamp
    ? new Date(timestamp * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : null;
  const fromName = currencyName(from);
  const toName = currencyName(to);
  const stats = statsOf(series, 30);

  const faqs: IPairContent["faqs"] = [];
  if (rate != null && asOf) {
    faqs.push({
      question: `What is the ${from} to ${to} exchange rate today?`,
      answer: `1 ${fromName} (${from}) is worth ${fmtRate(rate)} ${toName} (${to}) at the mid-market rate, as of ${asOf}. That makes 1 ${to} worth ${fmtRate(1 / rate)} ${from}.`,
    });
  }
  if (stats) {
    const dir = stats.changePct >= 0 ? "a rise" : "a fall";
    faqs.push({
      question: `How has ${from} to ${to} changed over the last 30 days?`,
      answer: `Between ${fmtDate(stats.startDate)} and ${fmtDate(stats.endDate)}, ${from} to ${to} went from ${fmtRate(stats.start)} to ${fmtRate(stats.end)}, ${dir} of ${Math.abs(stats.changePct).toFixed(2)}%. The lowest daily rate in that period was ${fmtRate(stats.low)} and the highest was ${fmtRate(stats.high)}.`,
    });
  }
  faqs.push({
    question: `Will I get this rate when I exchange ${from} for ${to}?`,
    answer: `Usually not exactly. This is the mid-market rate, the midpoint between the buy and sell price. Banks and money transfer services add a margin to it, and some add a fee, so compare how much ${to} you will receive rather than the rate they advertise.`,
  });

  const slug = pairSlug(from, to);
  return {
    from,
    to,
    fromName,
    toName,
    slug,
    url: `${SITE_URL}${pairPath(from, to)}`,
    title: `Convert ${fromName} to ${toName} (${from} to ${to})`,
    h1: `Convert ${fromName} to ${toName}`,
    // Kept under ~155 characters so search results show it whole.
    description:
      rate != null && asDate
        ? `1 ${from} = ${fmtRate(rate)} ${to} (mid-market, ${asDate}). Convert ${fromName} to ${toName} with a 30-day chart and conversion table.`
        : `Convert ${fromName} to ${toName} at the mid-market rate, with a 30-day ${from} to ${to} chart and a conversion table.`,
    rate,
    inverse: rate ? 1 / rate : null,
    timestamp,
    asOf,
    series,
    stats,
    faqs,
    reverse: { from: to, to: from },
    related: relatedPairs(from, to, 5),
    api: apiExamples(from, to),
  };
}
