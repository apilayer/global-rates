import { notFound } from "next/navigation";
import { getPairContent } from "@/lib/pair-content";
import { homeMarkdown, pairMarkdown } from "@/lib/markdown";
import { ALL_PAIRS, pairPath, pairSlug, parsePairSlug } from "@/lib/pairs";
import { SITE_URL } from "@/lib/site";

// Served at /<slug>.md through the rewrite in next.config.ts.
export const revalidate = 1800;
export const dynamicParams = true;

export function generateStaticParams() {
  return [{ slug: "index" }, ...ALL_PAIRS.map((p) => ({ slug: pairSlug(p.from, p.to) }))];
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let body: string;
  let canonical: string;
  if (slug === "index") {
    body = await homeMarkdown();
    canonical = SITE_URL;
  } else {
    const pair = parsePairSlug(slug);
    if (!pair) notFound();
    body = pairMarkdown(await getPairContent(pair));
    canonical = `${SITE_URL}${pairPath(pair.from, pair.to)}`;
  }
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The HTML page is the one to index; this copy is for AI tools.
      Link: `<${canonical}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
