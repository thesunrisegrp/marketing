import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { StoreProvider } from "@/components/StoreProvider";
import { Toast } from "@/components/Toast";
import { directors, site } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default:
      "The Sunrise Group · Jewellers | Handcrafted Fine Jewellery, Lab-Grown & Natural Diamonds",
    template: "%s | The Sunrise Group · Jewellers",
  },
  description: site.description,
  applicationName: site.brand,
  keywords: [
    "handcrafted fine jewellery",
    "lab grown diamond engagement rings",
    "natural diamond jewellery",
    "lab grown gemstones",
    "14k gold jewelry",
    "18kt gold jewellery",
    "platinum engagement ring",
    "black gold ring",
    "jewellery exporter India",
    "wholesale fine jewellery",
    "private label jewellery manufacturer",
    "third generation jewellers",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.brand,
    title: "The Sunrise Group · Jewellers",
    description: site.tagline,
    url: site.url,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Sunrise Group · Jewellers",
    description: site.tagline,
  },
  robots: {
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
  themeColor: "#7b1e34",
};

const orgLd = {
  "@context": "https://schema.org",
  "@type": "JewelryStore",
  "@id": `${site.url}/#organization`,
  name: site.brand,
  legalName: site.name,
  url: site.url,
  logo: `${site.url}/icon.svg`,
  image: `${site.url}/opengraph-image`,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  address: { "@type": "PostalAddress", streetAddress: site.address.line1 },
  areaServed: site.markets,
  priceRange: "$$-$$$$",
  founder: directors
    .filter((d) => d.role.startsWith("Founder"))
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
    "Handcrafted gold jewellery",
    "Platinum jewellery",
    "Bespoke engagement rings",
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: site.phone,
      email: site.email,
      contactType: "customer service",
      availableLanguage: ["English", "Hindi"],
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
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-ivory antialiased">
        <JsonLd data={[orgLd, websiteLd]} />
        <StoreProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
