import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetail, ProductView } from "@/components/ProductDetail";
import {
  byFeatured,
  categoryById,
  DELIVERY_DAYS,
  gemById,
  metalById,
  type Product,
  productBySlug,
  products,
  shapeLabel,
  stoneLine,
} from "@/lib/catalog";
import { scenesFor } from "@/lib/scenes";
import { metaClip, site } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** Countries we deliver to, for shipping and returns structured data. */
const SHIP_COUNTRIES = ["US", "GB", "CA", "AU", "AE", "IT"];
/** Days on the road at most, within our delivery target. */
const TRANSIT_DAYS = 5;
/** Shipping is free on orders above this, in US dollars. */
const FREE_SHIPPING_OVER = 500;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug.get(slug);
  if (!p) return {};
  const carats = p.variants.map((v) => v.carat);
  const caratText = !carats.length
    ? ""
    : Math.min(...carats) === Math.max(...carats)
      ? `, ${carats[0]} ct`
      : `, ${Math.min(...carats)} to ${Math.max(...carats)} ct`;
  const desc = metaClip(
    `${p.name}: ${stoneLine(p)[0].toLowerCase()}${stoneLine(p).slice(1)}${caratText}, handcrafted in gold, platinum or silver${p.fromPrice ? ` from US$${p.fromPrice.toLocaleString("en-US")}` : ""}, with a complimentary certificate and 30-day returns.`,
  );
  return {
    title: `${p.name} · ${stoneLine(p)}`,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: {
      title: p.name,
      description: desc,
      type: "website",
      images: [
        {
          url: `${site.url}${p.image}`,
          width: 1600,
          height: 2000,
          alt: p.alt,
        },
      ],
    },
  };
}

/** The schema.org offer of a priced design. */
function offerFor(p: Product, fromPrice: number) {
  const url = `${site.url}/product/${p.slug}`;
  return {
    "@type": "Offer",
    priceCurrency: "USD",
    price: fromPrice,
    priceSpecification: {
      "@type": "PriceSpecification",
      priceCurrency: "USD",
      minPrice: fromPrice,
      maxPrice: Math.max(
        ...p.variants.flatMap((v) => Object.values(v.prices) as number[]),
      ),
    },
    availability: "https://schema.org/MadeToOrder",
    itemCondition: "https://schema.org/NewCondition",
    url,
    seller: { "@id": `${site.url}/#organization` },
    // Below the threshold the cost is quoted, so it is left out here.
    shippingDetails: (fromPrice > FREE_SHIPPING_OVER ? SHIP_COUNTRIES : []).map(
      (country) => ({
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: "USD",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: country,
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 5,
            maxValue: DELIVERY_DAYS - TRANSIT_DAYS,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 2,
            maxValue: TRANSIT_DAYS,
            unitCode: "DAY",
          },
        },
      }),
    ),
    // The return label is prepaid in the United States (see the policy).
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "US",
      returnPolicyCategory:
        "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 30,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/FreeReturn",
    },
  };
}

/** Four pieces to show beside this one: same kind first, then same collection. */
function relatedTo(p: Product) {
  const others = products.filter((x) => x.id !== p.id).sort(byFeatured);
  const score = (x: Product) =>
    (x.category === p.category ? 2 : 0) +
    (x.type === p.type ? 2 : 0) +
    (x.tone === p.tone ? 2 : 0) +
    (x.collection === p.collection ? 1 : 0) +
    (x.stone === p.stone ? 1 : 0);
  return others.sort((a, b) => score(b) - score(a)).slice(0, 4);
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = productBySlug.get(slug);
  if (!p) notFound();
  const cat = categoryById[p.category];
  const related = relatedTo(p);
  const scenes = scenesFor(p);
  const url = `${site.url}/product/${p.slug}`;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            sku: p.sku,
            url,
            image: `${site.url}${p.image}`,
            description: p.description,
            category: cat.label,
            brand: { "@type": "Brand", name: site.brand },
            material: p.metals.map((m) => metalById[m].label).join(", "),
            additionalProperty: [
              {
                "@type": "PropertyValue",
                name: "Stone",
                value: p.stones.map((s) => gemById[s].label).join(", "),
              },
              {
                "@type": "PropertyValue",
                name: "Shape",
                value: (p.shapeKnown ? p.shapes : p.also)
                  .map(shapeLabel)
                  .join(", "),
              },
              ...(p.carat
                ? [
                    {
                      "@type": "PropertyValue",
                      name: "Carat weight",
                      value: `About ${p.carat} ct in total`,
                    },
                  ]
                : []),
              ...(p.closure
                ? [
                    {
                      "@type": "PropertyValue",
                      name: p.closure.title,
                      value: p.closure.label,
                    },
                  ]
                : []),
              {
                "@type": "PropertyValue",
                name: "Collection",
                value: p.collection,
              },
            ],
            // Designs that are priced on request carry no offer.
            ...(p.fromPrice === null
              ? {}
              : { offers: offerFor(p, p.fromPrice) }),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: site.url,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: cat.label,
                item: `${site.url}/shop/${cat.id}`,
              },
              { "@type": "ListItem", position: 3, name: p.name, item: url },
            ],
          },
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 lg:px-8 lg:pb-10">
        <Breadcrumbs
          items={[
            { href: "/shop", label: "Shop" },
            { href: `/shop/${cat.id}`, label: cat.label },
            { label: p.name },
          ]}
        />
        <div className="mt-6">
          <Suspense
            fallback={<ProductView product={p} scenes={scenes} firstPaint />}
          >
            <ProductDetail product={p} scenes={scenes} />
          </Suspense>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <h2 className="font-display text-3xl text-ink lg:text-4xl">
            You may also love
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
