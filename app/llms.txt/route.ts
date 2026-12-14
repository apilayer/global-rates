import { ALL_PAIRS, currencyName, pairPath, pairSlug } from "@/lib/pairs";
import { SITE_URL } from "@/lib/site";

// Generated so the pair list always matches the pages that exist.
export const dynamic = "force-static";

const INTRO = "# GlobalRates - free currency converter and exchange rates\n\n> A free tool that converts an amount between 170+ world currencies at\n> mid-market rates, charts how a rate has moved over time, and compares what\n> money transfer providers actually pay out. Powered by the Exchangerates API\n> from APILayer.\n\n## What it answers\n\n- **What is the exchange rate today?** Mid-market rates for 170+\n  currencies, refreshed every 30 minutes.\n- **How much is X in Y?** Enter an amount and both currencies; your home\n  currency is detected automatically.\n- **How has this rate moved?** Historical charts and fluctuation over a chosen\n  date range.\n- **What will I actually receive?** The mid-market rate is not what a provider\n  pays out. The comparison view shows the real payout side by side.\n\n## Mid-market rate vs what you get\n\nThe mid-market rate is the midpoint between the buy and sell price of a\ncurrency pair, and it is the number quoted almost everywhere. It is not what\nyou are paid. Providers take a margin on the rate, sometimes alongside a fixed\nfee, so two services quoting \"no fees\" can still pay out very different\namounts. Comparing payouts rather than advertised rates is the only reliable\nway to tell them apart.\n\n## Data sources\n\n- Exchangerates API (https://exchangeratesapi.io), an APILayer product, for\n  current rates, conversion, historical time-series and fluctuation.\n- ipstack (https://ipstack.com) to detect your country so the home currency is\n  preselected.\n- Mediastack (https://mediastack.com) for the currency news shown per pair.\n\nAll three are APILayer products with free tiers.\n\n## Limits\n\n- Rates are indicative mid-market figures, not a dealable quote.\n- Provider payouts change through the day and by amount and corridor.\n- Nothing here is financial advice.\n\n";

const FAQ = "## Frequently asked questions\n\n### What is GlobalRates?\n\nGlobalRates is a free currency converter and exchange rate tool that converts an amount from one currency into another and shows how that rate has moved over time. It supports currency conversion, historical rate charts, currency fluctuation, and side-by-side comparison of what money transfer providers actually pay out. GlobalRates is powered by Exchangerates API.\n\n### What is the data source for GlobalRates?\n\nGlobalRates is powered by Exchangerates API, a foreign exchange rate API from APILayer. Exchangerates API provides the exchange rates, currency conversion, historical time-series, and fluctuation data used throughout the tool. Two APILayer services support the experience around it: ipstack detects your country so your home currency is selected automatically, and Mediastack supplies the currency news shown for each pair.\n\n### How do I convert one currency into another?\n\nEnter an amount in the converter, choose the currency you are converting from and the currency you are converting to, and GlobalRates returns the converted amount at the latest available mid-market rate. Developers can perform the same conversion programmatically using the Exchangerates API convert endpoint.\n\n### What is a currency exchange rate?\n\nA currency exchange rate is how much one currency is worth when expressed in another. A USD/EUR rate of 0.92 means one US dollar is worth 0.92 euros. The rates shown on GlobalRates are mid-market rates \u2014 the midpoint between the buy and sell price \u2014 which is the rate banks and transfer providers start from before adding their own margin.\n\n### What are historical exchange rates?\n\nHistorical exchange rates are the rates that applied on past dates rather than right now. Exchangerates API supports historical data through its time-series and fluctuation endpoints, letting developers request a date range and retrieve how a currency pair moved across it. GlobalRates uses this to draw its rate charts and to show whether a pair has strengthened or weakened over the period.\n\n### What is Exchangerates API?\n\nExchangerates API is a current and historical foreign exchange rate API that lets developers retrieve the latest rates, convert between currencies, and pull historical FX data. It covers currencies worldwide and supports current rates, currency conversion, time-series data, fluctuation data, and a full list of supported currency symbols.\n\n### How can I use Exchangerates API for currency conversion?\n\nSend a source currency, a target currency, and an amount to the Exchangerates API convert endpoint to receive the converted value along with the rate used. For the latest rates without conversion, request the latest endpoint with a base currency. For historical analysis, request a date range from the time-series or fluctuation endpoints. Exchangerates API returns structured JSON that can be integrated into websites, mobile apps, and backend services.\n\n### What can I build with an exchange rate API like Exchangerates API?\n\nExchangerates API can be used to build currency converters, international pricing and checkout flows, invoicing and accounting tools, travel and remittance apps, financial dashboards, rate alerting services, and analytics tools that track currency trends. Any application that needs to price, report, or compare across currencies can use it as its exchange rate source.\n\n";

export function GET() {
  const pairs = ALL_PAIRS.map(
    (p) =>
      `- [${currencyName(p.from)} to ${currencyName(p.to)}](${SITE_URL}${pairPath(p.from, p.to)}): ${p.from} to ${p.to} rate, 30-day chart and conversion table ([markdown](${SITE_URL}/${pairSlug(p.from, p.to)}.md))`,
  ).join("\n");
  const body = [
    INTRO.trimEnd(),
    "",
    "## Pages",
    "",
    `- [Currency converter](${SITE_URL}): convert between 170+ currencies ([markdown](${SITE_URL}/index.md))`,
    `- [Money transfer comparison](${SITE_URL}/compare): what providers pay out against the mid-market rate`,
    "",
    "## Currency pairs",
    "",
    `Every pair of supported currencies has a page at ${SITE_URL}/<from>-to-<to> (lowercase ISO codes, e.g. usd-to-ghs), with a markdown copy at the same URL plus .md. The most used pairs:`,
    "",
    pairs,
    "",
    FAQ.trimEnd(),
    "",
    "## Links",
    "",
    `- Tool: ${SITE_URL}`,
    "- Exchangerates API: https://exchangeratesapi.io",
    "- APILayer: https://apilayer.com",
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
