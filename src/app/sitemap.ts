import type { MetadataRoute } from "next";
import { projectSlugs, serviceSlugs } from "@/content";
import { locales, localePath } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/seo";

const lastModified = new Date("2026-12-29");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" },
    ...serviceSlugs.map((slug) => ({ path: `/services/${slug}`, priority: slug === "ecommerce" ? 0.95 : 0.85, changeFrequency: "monthly" as const })),
    { path: "/work", priority: 0.85, changeFrequency: "monthly" },
    ...projectSlugs.map((slug) => ({ path: `/work/${slug}`, priority: 0.7, changeFrequency: "monthly" as const })),
    { path: "/free-audit", priority: 0.9, changeFrequency: "monthly" },
    { path: "/consultation", priority: 0.8, changeFrequency: "yearly" },
    { path: "/about", priority: 0.6, changeFrequency: "yearly" },
    { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  ];
  return paths.flatMap(({ path, priority, changeFrequency }) =>
    locales.map((locale) => ({
      url: absoluteUrl(localePath(locale, path)),
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries([...locales.map((l) => [l, absoluteUrl(localePath(l, path))]), ["x-default", absoluteUrl(localePath("en", path))]]),
      },
    })),
  );
}
