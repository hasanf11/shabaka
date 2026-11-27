import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { locales, localePath, type Locale } from "./i18n";
import { site } from "./site";

export const ogImage = {
  url: "/brand/og.jpg",
  width: 1200,
  height: 630,
  alt: "Shabaka",
};

export function absoluteUrl(path = "/") {
  return `${site.url}${path === "/" ? "" : path}`;
}

type PageMetaInput = {
  locale: Locale;
  path: string; // path without locale prefix, "/" for home
  title?: string; // page title (template applied) - omit for home
  description: string;
  type?: "website" | "article";
};

export function pageMetadata({ locale, path, title, description, type = "website" }: PageMetaInput): Metadata {
  const dict = getDictionary(locale);
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = absoluteUrl(localePath(l, path));
  languages["x-default"] = absoluteUrl(localePath("en", path));
  const url = absoluteUrl(localePath(locale, path));
  const fullTitle = title ? dict.meta.template.replace("%s", title) : dict.meta.title;

  return {
    title: title ? title : { absolute: dict.meta.title },
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type,
      url,
      siteName: site.name,
      title: fullTitle,
      description,
      locale: locale === "ar" ? "ar_LB" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_LB"],
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
  };
}
