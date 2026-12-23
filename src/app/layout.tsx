import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Libre_Caslon_Display } from "next/font/google";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { StoreProvider } from "@/components/StoreProvider";
import { company, directors, site } from "@/lib/site";

const caslon = Libre_Caslon_Display({
  variable: "--font-caslon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Fine Jewelry, Lab-Grown & Natural Diamonds`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.brand,
  keywords: [
    "handcrafted fine jewelry",
    "lab grown diamond engagement rings",
    "natural diamond jewelry",
    "pink diamond ring",
    "yellow diamond jewelry",
    "14k gold jewelry",
    "18kt gold jewelry",
    "platinum engagement ring",
    "lab grown diamond tennis bracelet",
    "lab grown diamond necklace",
    "gemstone jewelry",
    "wholesale fine jewelry",
    "private label jewelry manufacturer",
    "third generation jewelers",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.brand,
    title: site.name,
    description: site.tagline,
    url: site.url,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.tagline,
  },
  // The review copy on GitHub Pages stays out of search results; its
  // canonical links point to the real domain.
  robots:
    process.env.NEXT_PUBLIC_DEMO === "1"
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

const orgLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${site.url}/#organization`,
  name: site.brand,
  legalName: company.name || site.legalName,
  url: site.url,
  logo: `${site.url}/icon.svg`,
  image: `${site.url}/opengraph-image`,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  ...(company.registeredOffice && {
    address: {
      "@type": "PostalAddress",
      streetAddress: company.registeredOffice,
    },
  }),
  areaServed: [...site.markets, "Worldwide"],
  currenciesAccepted: "USD",
  priceRange: "$$-$$$$",
  // The first three founded the house together.
  founder: directors
    .slice(0, 3)
    .map((d) => ({ "@type": "Person", name: d.name })),
  employee: directors.map((d) => ({
    "@type": "Person",
    name: d.name,
    jobTitle: d.role,
  })),
  knowsAbout: [
    "Lab-grown diamonds",
    "Natural diamonds",
    "Lab-grown gemstones",
    "Natural gemstones",
    "Handcrafted gold jewelry",
    "Platinum jewelry",
    "Bespoke engagement rings",
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: site.phone,
      email: site.email,
      contactType: "customer service",
      availableLanguage: "English",
    },
  ],
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  url: site.url,
  name: site.brand,
  publisher: { "@id": `${site.url}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${site.url}/search?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={`${caslon.variable} ${instrument.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-white antialiased">
        <JsonLd data={[orgLd, websiteLd]} />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
