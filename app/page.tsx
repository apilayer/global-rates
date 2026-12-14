import { HomeClient } from "@/components/HomeClient";
import { StructuredData } from "@/components/StructuredData";
import { getPairCards, getTickerItems } from "@/lib/market";
import { crossRate, getLatest, getSeries, toCandles } from "@/lib/rates";

// Re-render with fresh rates on the same clock the rate table is cached on.
export const revalidate = 1800;

// USD → EUR until the visitor's location or saved pair picks another one in the browser.
const FROM = "USD";
const TO = "EUR";

export default async function Home() {
  const [latest, series, cards, ticker] = await Promise.all([
    getLatest(),
    getSeries(FROM, TO, 360),
    getPairCards(FROM),
    getTickerItems(),
  ]);

  return (
    <>
      <StructuredData />
      <HomeClient
        initial={{
          from: FROM,
          to: TO,
          rate: latest ? crossRate(latest, FROM, TO) : null,
          timestamp: latest?.timestamp ?? null,
          candles: toCandles(series, 30),
          cards,
          ticker,
        }}
      />
    </>
  );
}
