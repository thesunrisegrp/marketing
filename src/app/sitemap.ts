import type { MetadataRoute } from "next";
import { categories, collectionList, products } from "@/lib/catalog";
import { policies } from "@/lib/policies";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: "daily" | "weekly" | "monthly" = "weekly",
  ) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "daily"),
    page("/shop", 0.9, "daily"),
    ...categories.map((c) => page(`/shop/${c.id}`, 0.9, "daily")),
    page("/collections", 0.7),
    ...collectionList.map((c) => page(`/collections/${c.slug}`, 0.6)),
    ...products.map((p) => ({
      ...page(`/product/${p.slug}`, 0.8),
      images: [`${site.url}${p.image}`],
    })),
    page("/responsibility", 0.5, "monthly"),
    page("/bespoke", 0.7, "monthly"),
    page("/stockists", 0.5, "monthly"),
    page("/about", 0.6, "monthly"),
    page("/guide", 0.6, "monthly"),
    page("/guide/diamonds", 0.6, "monthly"),
    page("/guide/gemstones", 0.6, "monthly"),
    page("/guide/metals", 0.6, "monthly"),
    page("/contact", 0.5, "monthly"),
    page("/policies", 0.3, "monthly"),
    page("/credits", 0.1, "monthly"),
    ...policies.map((p) => page(`/policies/${p.slug}`, 0.3, "monthly")),
  ];
}
