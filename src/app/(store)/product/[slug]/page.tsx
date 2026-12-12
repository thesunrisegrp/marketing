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
import { photoSrc } from "@/lib/photo-src";
import { metaClip, site } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** Countries we deliver to, for shipping and returns structured data. */
const SHIP_COUNTRIES = ["US", "GB", "CA", "AU", "AE", "IT", "IN"];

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
      ? `available in ${p.shapes.length} diamond shapes,`
      : `${shapeLabel(p.shape).toLowerCase()}`;
  const desc = metaClip(
    `${p.name}, ${shapeText} ${stoneLabel(p.stoneType).toLowerCase()}, ${p.carat.toFixed(2)} ct. Handcrafted in India from US$${p.fromPrice.toLocaleString("en-US")}. Certified, with 30-day returns.`,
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
          url: `${photoSrc(p.photo)}?auto=compress&cs=tinysrgb&w=1200&h=630&fit=crop`,
          width: 1200,
          height: 630,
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
  const sibling = products.find(
    (x) => x.designId === p.designId && x.id !== p.id,
  );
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
            image: `${photoSrc(p.photo)}?auto=compress&cs=tinysrgb&w=1200`,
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
            <ProductDetail
              product={p}
              sibling={
                sibling
                  ? {
                      slug: sibling.slug,
                      stoneType: sibling.stoneType,
                      price:
                        sibling.prices[sibling.defaultMetal] ??
                        sibling.fromPrice,
                    }
                  : undefined
              }
            />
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
