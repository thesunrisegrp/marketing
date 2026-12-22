import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetail } from "@/components/ProductDetail";
import {
  categoryById,
  gemById,
  metalById,
  onePerDesign,
  productBySlug,
  products,
  shapeLabel,
  stoneLabel,
} from "@/lib/catalog";
import { metaClip, site } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** Countries we deliver to, for shipping and returns structured data. */
const SHIP_COUNTRIES = ["US", "GB", "CA", "AU", "AE", "IT"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug.get(slug);
  if (!p) return {};
  const shapeText =
    p.shapes.length > 1
      ? `in ${p.shapes.length} diamond shapes`
      : `${shapeLabel(p.shape).toLowerCase()} cut`;
  const carats = p.variants.map((v) => v.carat);
  const caratText =
    Math.min(...carats) === Math.max(...carats)
      ? `${p.carat} ct`
      : `${Math.min(...carats)} to ${Math.max(...carats)} ct`;
  const desc = metaClip(
    `${p.name}: ${stoneLabel(p.stoneType).toLowerCase()}s ${shapeText}, ${caratText}, in gold, platinum or silver. Handcrafted from US$${p.fromPrice.toLocaleString("en-US")}, with a complimentary certificate and 30-day returns.`,
  );
  return {
    title: `${p.name} · ${stoneLabel(p.stoneType)}`,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: {
      title: p.name,
      description: desc,
      type: "website",
      images: [
        {
          url: `${site.url}${p.image}`,
          width: 1200,
          height: 1500,
          alt: p.alt,
        },
      ],
    },
  };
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
  const sameCollection = products.filter(
    (x) =>
      x.collection === p.collection &&
      x.id !== p.id &&
      x.designId !== p.designId,
  );
  const similar = products
    .filter(
      (x) =>
        x.category === p.category &&
        x.designId !== p.designId &&
        x.stoneType === p.stoneType,
    )
    .slice(0, 8 - sameCollection.length);
  const related = onePerDesign([...sameCollection, ...similar]).slice(0, 4);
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
                value: stoneLabel(p.stoneType),
              },
              {
                "@type": "PropertyValue",
                name: "Gemstone",
                value: gemById[p.gem]?.label,
              },
              {
                "@type": "PropertyValue",
                name: "Shape",
                value: shapeLabel(p.shape),
              },
              {
                "@type": "PropertyValue",
                name: "Carat weight",
                value: `${p.carat.toFixed(2)} ct`,
              },
              {
                "@type": "PropertyValue",
                name: "Collection",
                value: p.collection,
              },
            ],
            offers: {
              "@type": "Offer",
              priceCurrency: "USD",
              price: p.fromPrice,
              priceSpecification: {
                "@type": "PriceSpecification",
                priceCurrency: "USD",
                minPrice: p.fromPrice,
                maxPrice: Math.max(
                  ...p.variants.flatMap(
                    (v) => Object.values(v.prices) as number[],
                  ),
                ),
              },
              availability: p.readyToShip
                ? "https://schema.org/InStock"
                : "https://schema.org/MadeToOrder",
              itemCondition: "https://schema.org/NewCondition",
              url,
              seller: { "@id": `${site.url}/#organization` },
              shippingDetails: SHIP_COUNTRIES.map((country) => ({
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
                    minValue: p.readyToShip ? 1 : p.leadDays,
                    maxValue: p.readyToShip ? 3 : p.leadDays + 5,
                    unitCode: "DAY",
                  },
                  transitTime: {
                    "@type": "QuantitativeValue",
                    minValue: 3,
                    maxValue: 7,
                    unitCode: "DAY",
                  },
                },
              })),
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: SHIP_COUNTRIES,
                returnPolicyCategory:
                  "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 30,
                returnMethod: "https://schema.org/ReturnByMail",
                returnFees: "https://schema.org/FreeReturn",
              },
            },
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
          <Suspense>
            <ProductDetail product={p} />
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
