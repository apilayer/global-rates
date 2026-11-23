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
    "Convert any amount between 170+ world currencies at live mid-market rates, see how the rate has moved over time, and compare what money transfer providers actually pay out. Free, no sign-up, powered by the Exchangerates API.",
  locale: "en_US",
} as const;

export const SITE_URL = `${SITE.origin}${SITE.publicPath}`;
