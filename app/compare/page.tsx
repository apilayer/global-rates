import type { Metadata } from "next";
import { CompareClient } from "@/components/CompareClient";
import { getTickerItems } from "@/lib/market";
import { SITE, SITE_URL } from "@/lib/site";

export const revalidate = 1800;

const TITLE = "Compare Money Transfer Rates and Fees";
const DESCRIPTION =
  "Enter an amount and a currency pair to see the mid-market rate and estimated payouts from providers like Wise, Revolut and Western Union.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} · ${SITE.name}` },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/compare` },
  openGraph: { type: "website", url: `${SITE_URL}/compare`, siteName: SITE.name, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default async function ComparePage() {
  return <CompareClient tickerItems={await getTickerItems()} />;
}
