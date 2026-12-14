import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { TickerTape } from "@/components/layout/TickerTape";
import { Footer } from "@/components/layout/Footer";
import { ConversionTables } from "@/components/features/ConversionTables";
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
        <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-6 sm:px-6 md:py-8">
          <section className="relative -mx-4 overflow-hidden rounded-none border-b border-(--color-border) px-8 pb-8 pt-4 sm:-mx-6 sm:rounded-2xl sm:border sm:px-12 sm:pb-9 sm:pt-8">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--color-brand)/16,_transparent_55%)]" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_minmax(380px,440px)] lg:gap-12">
              <div>
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-xs text-(--color-text-muted)">
                  <Link href="/" className="hover:text-(--color-brand)">
                    Currency converter
                  </Link>
                  <span className="text-(--color-text-dim)">/</span>
                  <span className="text-(--color-text)">
                    {from} to {to}
                  </span>
                </nav>
                <h1 className="mt-3 text-[2rem] font-semibold leading-[1.24] tracking-tight text-(--color-text) md:text-[2.8125rem] md:leading-[3.5rem]">
                  {CURRENCIES[from]?.flag} {c.h1} {CURRENCIES[to]?.flag}
                </h1>
                {c.rate != null && c.asOf ? (
                  <>
                    <p className="mt-4 text-2xl font-semibold text-(--color-text) tabular md:text-3xl">
                      1 {from} = {fmtRate(c.rate)} {to}
                    </p>
                    <p className="mt-1 text-sm text-(--color-text-muted)">
                      1 {to} = {fmtRate(1 / c.rate)} {from} · Mid-market rate as of{" "}
                      <time dateTime={new Date(c.timestamp! * 1000).toISOString()}>{c.asOf}</time>
                    </p>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-(--color-text-muted)">The {from} to {to} rate is unavailable right now.</p>
                )}
                <p className="mt-4 max-w-md text-sm text-(--color-text-muted)">
                  Rates are mid-market figures from the Exchangerates API, refreshed every 30 minutes. They are for
                  information only, not a quote you can trade at.
                </p>
              </div>
              <div>
                <PairConverter
                  from={from}
                  to={to}
                  initial={c.rate != null && c.timestamp != null ? { rate: c.rate, timestamp: c.timestamp } : null}
                />
              </div>
            </div>
          </section>

          <section className="mx-4 rounded-xl border border-(--color-border) bg-(--color-surface) p-4 sm:mx-6 md:p-6">
            <h2 className="text-lg font-semibold text-(--color-text) md:text-xl">
              {from} to {to} over the last 30 days
            </h2>
            {c.stats && (
              <p className="mb-4 mt-1 text-sm text-(--color-text-muted)">
                {c.stats.changePct >= 0 ? "Up" : "Down"} {Math.abs(c.stats.changePct).toFixed(2)}% · low {fmtRate(c.stats.low)} ·
                high {fmtRate(c.stats.high)}
              </p>
            )}
            <RateLineChart series={c.series} from={from} to={to} />
          </section>

          {c.rate != null && <ConversionTables from={from} to={to} rate={c.rate} amounts={QUICK_AMOUNTS} />}

          <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
            <h2 className="text-xl font-semibold text-(--color-text)">Related currency pairs</h2>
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
                      {p.from}/{p.to} →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section id="faq" className="mx-auto max-w-[1400px] px-4 sm:px-6">
            <h2 className="mb-4 border-b border-(--color-border) pb-3 text-xl font-semibold text-(--color-text)">
              {from} to {to}: frequently asked questions
            </h2>
            <div className="mx-auto max-w-3xl divide-y divide-(--color-border) overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface)">
              {c.faqs.map((f) => (
                <div key={f.question} className="px-5 py-4">
                  <h3 className="text-sm font-semibold text-(--color-text)">{f.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--color-text-muted)">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>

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
      <div className="rounded-xl border border-(--color-brand)/30 bg-(--color-surface) p-5 md:p-6">
        <h2 className="text-xl font-semibold text-(--color-text)">Get this rate in your app</h2>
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
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Currency converter", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: `${c.from} to ${c.to}`, item: c.url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}
