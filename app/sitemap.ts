import type { MetadataRoute } from "next";
import { categories } from "@/data/catalog";
import { SITE_URL } from "@/lib/seo";
import { getSharedProducts } from "@/lib/catalog-storage";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getSharedProducts();
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/brands/super-deal`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
    ...categories
      .filter((category) => products.some((product) => product.category === category.slug))
      .map((category) => ({
      url: `${SITE_URL}/categories/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      })),
    ...products.map((product) => ({
      url: `${SITE_URL}/products/${product.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
