import { MetadataRoute } from "next";
import { getProductCards, getBlogPosts, getPublishedCombos, getPublishedCategories } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/shop",
    "/combos",
    "/landscaping",
    "/subscriptions",
    "/blog",
    "/express-interest",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const products = getProductCards().map((p) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: new Date(),
  }));
  const posts = getBlogPosts().map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: new Date(),
  }));
  const combos = getPublishedCombos().map((c) => ({
    url: `${base}/combos/${c.slug}`,
    lastModified: new Date(),
  }));
  const cats = getPublishedCategories().map((c) => ({
    url: `${base}/shop?category=${c.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...products, ...posts, ...combos, ...cats];
}
