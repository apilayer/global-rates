import { BASE_PATH } from "./basePath";

/**
 * Canonical facts about this page: the address crawlers and share links use.
 * Origin from NEXT_PUBLIC_SITE_ORIGIN, path from NEXT_PUBLIC_BASE_PATH. Locally the base path is empty, so the
 * path falls back to the production one and the canonical still points at the live page.
 */
const DEFAULT_ORIGIN = "https://apilayer.com";
const DEFAULT_PATH = "/devtools/global-rates";

export const SITE = {
  name: "GlobalRates",
  origin: (process.env.NEXT_PUBLIC_SITE_ORIGIN || DEFAULT_ORIGIN).replace(/\/$/, ""),
  publicPath: BASE_PATH || DEFAULT_PATH,
  tagline: "What is the exchange rate today?",
  description:
    "Convert any amount between 170+ world currencies at mid-market rates, see how the rate has moved over time, and compare what money transfer providers actually pay out. Free, no sign-up, powered by the Exchangerates API.",
  locale: "en_US",
} as const;

export const SITE_URL = `${SITE.origin}${SITE.publicPath}`;

/**
 * The free Exchangerates API sign-up, tagged so sign-ups from GlobalRates can be counted.
 * `placement` says which button sent them (e.g. "header", "banner", "usd-to-eur").
 */
export function signupUrl(placement: string): string {
  const qs = new URLSearchParams({
    utm_source: "globalrates",
    utm_medium: "devtools",
    utm_campaign: "free_api_key",
    utm_content: placement,
  });
  return `https://app.apilayer.com/signup/exchangerate/free?${qs}`;
}
