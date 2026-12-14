import type { MetadataRoute } from "next";
import { LISTED_PAIRS, pairPath } from "@/lib/pairs";
import { getLatest } from "@/lib/rates";
import { SITE_URL } from "@/lib/site";

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Only list pairs the API currently has rates for, so no listed page is empty.
  const latest = await getLatest();
  const lastModified = latest ? new Date(latest.timestamp * 1000) : undefined;
  const pairs = latest ? LISTED_PAIRS.filter((p) => latest.rates[p.from] && latest.rates[p.to]) : [];
  return [
    { url: SITE_URL, lastModified, changeFrequency: "hourly", priority: 1 },
    ...pairs.map((p, i) => ({
      url: `${SITE_URL}${pairPath(p.from, p.to)}`,
      lastModified,
      changeFrequency: "hourly" as const,
      priority: i < 30 ? 0.9 : 0.6,
    })),
    { url: `${SITE_URL}/compare`, changeFrequency: "daily", priority: 0.8 },
  ];
}
