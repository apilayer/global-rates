import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "Compare money transfer rates and fees on GlobalRates";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ title: "Compare money transfer rates", rate: null, note: "Mid-market rate against estimated provider payouts" });
}
