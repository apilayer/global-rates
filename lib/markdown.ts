// Markdown copies of the pages, for llms.txt and AI tools. Built from the same content as the HTML.
import { FAQ_DATA } from "./faq";
import { ALL_PAIRS, currencyName, pairPath, pairSlug } from "./pairs";
import { fmtAmount, fmtRate, QUICK_AMOUNTS, type IPairContent } from "./pair-content";
import { formatTimestamp } from "./format-time";
import { crossRate, getLatest } from "./rates";
import { SITE, SITE_URL, signupUrl } from "./site";

export async function homeMarkdown(): Promise<string> {
  const latest = await getLatest();
  const usdEur = latest ? crossRate(latest, "USD", "EUR") : null;
  const lines = [
    `# Currency Converter`,
    ``,
    `> ${SITE.description}`,
    ``,
    `Page: ${SITE_URL}`,
    ``,
  ];
  if (usdEur != null && latest) {
    lines.push(`1 USD = ${fmtRate(usdEur)} EUR (mid-market rate as of ${formatTimestamp(latest.timestamp)}).`, ``);
  }
  lines.push(`## Currency pairs`, ``);
  for (const p of ALL_PAIRS) {
    const r = latest ? crossRate(latest, p.from, p.to) : null;
    lines.push(
      `- [${currencyName(p.from)} to ${currencyName(p.to)}](${SITE_URL}${pairPath(p.from, p.to)}) ([markdown](${SITE_URL}/${pairSlug(p.from, p.to)}.md))${r != null ? `: 1 ${p.from} = ${fmtRate(r)} ${p.to}` : ""}`,
    );
  }
  lines.push(``, `## Frequently asked questions`, ``);
  for (const f of FAQ_DATA) lines.push(`### ${f.question}`, ``, f.answer, ``);
  return lines.join("\n");
}

export function pairMarkdown(c: IPairContent): string {
  const lines = [`# ${c.h1}`, ``, `> ${c.description}`, ``, `Page: ${c.url}`, ``];
  if (c.rate != null && c.asOf) {
    lines.push(
      `## ${c.from} to ${c.to} rate`,
      ``,
      `- 1 ${c.from} = ${fmtRate(c.rate)} ${c.to}`,
      `- 1 ${c.to} = ${fmtRate(1 / c.rate)} ${c.from}`,
      `- Mid-market rate as of ${c.asOf}, from the Exchangerates API, refreshed every 30 minutes.`,
      ``,
      `## Quick conversion`,
      ``,
      `| ${c.from} | ${c.to} |`,
      `|---:|---:|`,
      ...QUICK_AMOUNTS.map((a) => `| ${a.toLocaleString("en-US")} | ${fmtAmount(a * c.rate!)} |`),
      ``,
      `| ${c.to} | ${c.from} |`,
      `|---:|---:|`,
      ...QUICK_AMOUNTS.map((a) => `| ${a.toLocaleString("en-US")} | ${fmtAmount(a / c.rate!)} |`),
      ``,
    );
  }
  if (c.stats) {
    lines.push(
      `## Last 30 days`,
      ``,
      `| Date | ${c.from} to ${c.to} |`,
      `|---|---:|`,
      ...c.series.map((p) => `| ${p.date} | ${fmtRate(p.rate)} |`),
      ``,
    );
  }
  lines.push(`## Frequently asked questions`, ``);
  for (const f of c.faqs) lines.push(`### ${f.question}`, ``, f.answer, ``);
  lines.push(
    `## Get this rate in your app`,
    ``,
    `With a free Exchangerates API key, ask for both currencies against EUR and divide:`,
    ``,
    "```js",
    c.api.freeSnippet,
    "```",
    ``,
    `Converting an amount directly (/convert), setting base=${c.from} and HTTPS need the Basic plan or higher.`,
    ``,
    `Get a free API key: ${signupUrl(`${c.slug}-md`)}`,
    ``,
    `## Related pairs`,
    ``,
    ...[c.reverse, ...c.related].map((p) => `- [${currencyName(p.from)} to ${currencyName(p.to)}](${SITE_URL}${pairPath(p.from, p.to)})`),
    ``,
  );
  return lines.join("\n");
}
