import type { Metadata, Viewport } from "next";
import { Open_Sans, Source_Code_Pro } from "next/font/google";
import { SITE, SITE_URL } from "@/lib/site";
import "./globals.css";

/**
 * Open Sans throughout, Source Code Pro for figures and raw data, matching the
 * other APILayer devtools. Weight 600 is the heading weight.
 *
 * The CSS variables are deliberately not named --font-sans / --font-mono:
 * those are Tailwind's own theme tokens, and pointing one at itself silently
 * breaks the family.
 */
const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Currency Converter: Exchange Rates Today · ${SITE.name}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "currency converter",
    "exchange rate today",
    "convert currency",
    "historical exchange rates",
    "currency fluctuation",
    "money transfer comparison",
    "mid-market rate",
    "exchangerates api",
  ],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE.name,
    title: `Currency Converter: Exchange Rates Today · ${SITE.name}`,
    description: SITE.description,
    locale: SITE.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: `Currency Converter: Exchange Rates Today · ${SITE.name}`,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  authors: [{ name: "APILayer", url: "https://apilayer.com/" }],
  creator: "APILayer",
};

/** themeColor belongs in `viewport`; in `metadata` it is dropped from the head. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafafa",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-(--color-bg) text-(--color-text) antialiased">
        {children}
      </body>
    </html>
  );
}
