import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** The social preview card: APILayer blue, a headline, an optional rate line and the timestamp. */
export function ogCard({ title, rate, note }: { title: string; rate?: string | null; note?: string | null }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0566f7",
          color: "#ffffff",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>GlobalRates by APILayer</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1 }}>{title}</div>
          {rate ? <div style={{ display: "flex", marginTop: 28, fontSize: 56, fontWeight: 600 }}>{rate}</div> : null}
        </div>
        <div style={{ display: "flex", fontSize: 26, opacity: 0.85 }}>{note ?? "Mid-market exchange rates, refreshed every 30 minutes"}</div>
      </div>
    ),
    OG_SIZE,
  );
}
