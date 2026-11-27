import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { isLocale, type Locale } from "./i18n";

/** Resolves and validates the locale param of a page. */
export async function resolveLocale(params: Promise<{ lang: string }>): Promise<{ locale: Locale; dict: ReturnType<typeof getDictionary> }> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { locale: lang, dict: getDictionary(lang) };
}
