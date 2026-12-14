import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "GlobalRates currency converter by APILayer";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ title: "Currency converter", rate: null, note: "Mid-market rates for 170+ currencies, refreshed every 30 minutes" });
}
