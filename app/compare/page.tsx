import { CompareClient } from "@/components/CompareClient";
import { getTickerItems } from "@/lib/market";

export const revalidate = 1800;

export default async function ComparePage() {
  return <CompareClient tickerItems={await getTickerItems()} />;
}
