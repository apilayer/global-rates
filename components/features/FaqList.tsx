import { FC } from "react";

export interface IFaqEntry {
  question: string;
  answer: string;
}

interface IFaqListProps {
  title: string;
  intro: string;
  items: IFaqEntry[];
}

const DOCS_URL = "https://docs.apilayer.com/apilayer/docs/exchange-rate-api";

/**
 * Shared FAQ layout for the converter and pair pages. Native <details>, so it works without JavaScript
 * and every answer is in the HTML (the FAQPage schema quotes the same text). Heading and intro sit in a
 * sticky left column on wide screens; the questions are a single ruled list on the right.
 */
export const FaqList: FC<IFaqListProps> = ({ title, intro, items }) => {
  return (
    <section id="faq" className="w-full scroll-mt-28">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-3xl font-bold tracking-[-0.01em] text-(--color-text)">{title}</h2>
          <p className="mt-3 text-base leading-relaxed text-(--color-text-muted)">{intro}</p>
          <p className="mt-6 text-sm text-(--color-text-muted)">
            Building with these rates?{" "}
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-(--color-brand) underline underline-offset-4 hover:text-(--color-brand-hover)"
            >
              Read the API docs
            </a>
          </p>
        </div>

        <div className="border-t border-(--color-border)">
          {items.map((item, i) => (
            <details key={item.question} className="group border-b border-(--color-border)" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-semibold leading-snug text-(--color-text) transition-colors hover:text-(--color-brand) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-brand) [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span
                  className="relative mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-(--color-border-strong) text-(--color-text) transition-colors group-open:border-(--color-brand) group-open:bg-(--color-brand) group-open:text-white"
                  aria-hidden="true"
                >
                  <span className="absolute h-0.5 w-3 rounded bg-current" />
                  <span className="absolute h-3 w-0.5 rounded bg-current group-open:hidden" />
                </span>
              </summary>
              <p className="max-w-[68ch] pb-6 pr-12 text-base leading-relaxed text-(--color-text-muted)">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
