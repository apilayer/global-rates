import { notFound } from "next/navigation";
import { ogCard, OG_SIZE } from "@/lib/og";
import { parsePairSlug } from "@/lib/pairs";
import { fmtRate, getPairContent } from "@/lib/pair-content";

export const alt = "Currency pair exchange rate";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 1800;

export default async function Image({ params }: { params: Promise<{ pair: string }> }) {
  const pair = parsePairSlug((await params).pair);
  if (!pair) notFound();
  const c = await getPairContent(pair);
  return ogCard({
    title: c.h1,
    rate: c.rate != null ? `1 ${c.from} = ${fmtRate(c.rate)} ${c.to}` : null,
    note: c.asOf ? `Mid-market rate on ${c.asOf}` : null,
  });
}
