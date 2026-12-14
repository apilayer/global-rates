import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { TickerTape } from "@/components/layout/TickerTape";
import { Footer } from "@/components/layout/Footer";
import { ConversionTables } from "@/components/features/ConversionTables";
import { FaqList } from "@/components/features/FaqList";
import { PairConverter } from "@/components/pair/PairConverter";
import { RateLineChart } from "@/components/pair/RateLineChart";
import { getTickerItems } from "@/lib/market";
import { ALL_PAIRS, currencyName, pairPath, pairSlug, parsePairSlug } from "@/lib/pairs";
import { fmtRate, getPairContent, QUICK_AMOUNTS, type IPairContent } from "@/lib/pair-content";
import { CURRENCIES } from "@/lib/constants";
import { SITE, SITE_URL, signupUrl } from "@/lib/site";

// The priority pairs are prebuilt; any other valid pair renders on first visit. Unknown codes are a 404.
export const dynamicParams = true;
export const revalidate = 1800;

export function generateStaticParams() {
  return ALL_PAIRS.map((p) => ({ pair: pairSlug(p.from, p.to) }));
}

type Props = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pair = parsePairSlug((await params).pair);
  if (!pair) return {};
  const c = await getPairContent(pair);
  return {
    title: { absolute: `${c.title} · ${SITE.name}` },
    description: c.description,
    alternates: { canonical: c.url },
    openGraph: { type: "website", url: c.url, siteName: SITE.name, title: c.title, description: c.description },
    twitter: { card: "summary_large_image", title: c.title, description: c.description },
  };
}

export default async function PairPage({ params }: Props) {
  const pair = parsePairSlug((await params).pair);
  if (!pair) notFound();
  const [c, ticker] = await Promise.all([getPairContent(pair), getTickerItems()]);
  const { from, to } = c;

  return (
    <div className="flex min-h-screen flex-col">
      <PairSchema c={c} />
      <Header />
      <TickerTape items={ticker} />

      <main className="flex-1">
        <section className="bg-(--color-brand) text-white">
          <div className="mx-auto grid max-w-[1400px] items-start gap-10 px-8 pb-12 pt-10 sm:px-12 lg:grid-cols-[1fr_440px] lg:gap-20 lg:pb-16 lg:pt-16">
            <div className="max-w-xl">
              <nav aria-label="Breadcrumb" className="text-sm text-white/80">
                <Link href="/" className="underline-offset-4 hover:underline">
                  Currency converter
                </Link>
                <span aria-hidden="true"> / </span>
                <span>
                  {from} to {to}
                </span>
              </nav>
              <h1 className="mt-6 text-5xl font-bold leading-[1.04] tracking-[-0.02em] md:text-6xl">{c.h1}</h1>
              {c.rate != null && c.asOf ? (
                <div className="mt-10 border-t border-white/25 pt-6">
                  <p className="text-3xl font-semibold tabular md:text-4xl">
                    1 {from} = {fmtRate(c.rate)} {to}
                  </p>
                  <p className="mt-2 text-sm text-white/80">
                    1 {to} = {fmtRate(1 / c.rate)} {from}. Mid-market rate on{" "}
                    <time dateTime={new Date(c.timestamp! * 1000).toISOString()}>{c.asOf}</time>, refreshed every 30
                    minutes from the Exchangerates API. It&apos;s for information, not a quote you can trade at.
                  </p>
                </div>
              ) : (
                <p className="mt-6 text-lg text-white/85">The {from} to {to} rate is unavailable right now.</p>
              )}
            </div>
            <div className="relative z-10 text-(--color-text) lg:-mb-40">
              <PairConverter
                from={from}
                to={to}
                initial={c.rate != null && c.timestamp != null ? { rate: c.rate, timestamp: c.timestamp } : null}
              />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1400px] space-y-16 px-4 py-14 sm:px-6 lg:pt-52">
          <section className="mx-4 rounded-xl border border-(--color-border) bg-(--color-surface) p-4 sm:mx-6 md:p-6">
            <h2 className="text-lg font-semibold text-(--color-text) md:text-xl">
              {from} to {to} over the last 30 days
            </h2>
            {c.stats && (
              <p className="mb-4 mt-1 text-sm text-(--color-text-muted)">
                {c.stats.changePct >= 0 ? "Up" : "Down"} {Math.abs(c.stats.changePct).toFixed(2)}% over 30 days, between a low of{" "}
                {fmtRate(c.stats.low)} and a high of {fmtRate(c.stats.high)}.
              </p>
            )}
            <RateLineChart series={c.series} from={from} to={to} />
          </section>

          {c.rate != null && <ConversionTables from={from} to={to} rate={c.rate} amounts={QUICK_AMOUNTS} />}

          <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
            <h2 className="text-3xl font-bold tracking-[-0.01em] text-(--color-text)">Related currency pairs</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {[c.reverse, ...c.related].map((p) => (
                <li key={pairSlug(p.from, p.to)}>
                  <Link
                    href={pairPath(p.from, p.to)}
                    className="flex items-center justify-between rounded-lg border border-(--color-border) bg-(--color-surface) px-3 py-2 transition-colors hover:border-(--color-brand) hover:text-(--color-brand)"
                  >
                    <span>
                      {CURRENCIES[p.from]?.flag} {currencyName(p.from)} to {currencyName(p.to)} {CURRENCIES[p.to]?.flag}
                    </span>
                    <span className="text-(--color-text-muted)">
                      {p.from}/{p.to}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <FaqList
            title={`${from} to ${to} questions`}
            intro={`What the ${currencyName(from)} to ${currencyName(to)} rate on this page means and how it has moved.`}
            items={c.faqs}
          />

          <DeveloperBlock c={c} />
        </div>
      </main>

      <Footer />
    </div>
  );
}

function DeveloperBlock({ c }: { c: IPairContent }) {
  return (
    <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
      <div className="rounded-xl bg-(--color-surface-2) p-6 md:p-8">
        <h2 className="text-3xl font-bold tracking-[-0.01em] text-(--color-text)">Get this rate in your app</h2>
        <p className="mt-2 max-w-3xl text-sm text-(--color-text-muted)">
          The {c.from} to {c.to} rate on this page comes from the Exchangerates API. With a free key, ask for both
          currencies against EUR and divide:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-(--color-border) bg-(--color-bg) p-4 text-xs leading-relaxed text-(--color-text)">
          <code>{c.api.freeSnippet}</code>
        </pre>
        <p className="mt-3 max-w-3xl text-sm text-(--color-text-muted)">
          Converting an amount directly (<code className="text-xs">{`/convert?from=${c.from}&to=${c.to}`}</code>), setting{" "}
          <code className="text-xs">base={c.from}</code> and HTTPS need the Basic plan or higher.
        </p>
        <a
          href={signupUrl(c.slug)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block rounded-md bg-(--color-brand) px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-(--color-brand-hover)"
        >
          Get a free API key
        </a>
      </div>
    </section>
  );
}

function PairSchema({ c }: { c: IPairContent }) {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": c.url,
        url: c.url,
        name: c.title,
        description: c.description,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE_URL },
        breadcrumb: { "@id": `${c.url}#breadcrumb` },
        mainEntity: { "@id": `${c.url}#rate` },
        ...(c.timestamp ? { dateModified: new Date(c.timestamp * 1000).toISOString() } : {}),
      },
      ...(c.rate != null
        ? [
            {
              "@type": "ExchangeRateSpecification",
              "@id": `${c.url}#rate`,
              currency: c.from,
              currentExchangeRate: {
                "@type": "UnitPriceSpecification",
                price: Number(c.rate.toPrecision(8)),
                priceCurrency: c.to,
                ...(c.timestamp ? { validFrom: new Date(c.timestamp * 1000).toISOString() } : {}),
              },
            },
          ]
        : []),
      {
        "@type": "FAQPage",
        "@id": `${c.url}#faq`,
        mainEntity: c.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${c.url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Currency converter", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: `${c.from} to ${c.to}`, item: c.url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}
