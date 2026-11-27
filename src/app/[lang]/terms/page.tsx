import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/terms">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).terms;
  return pageMetadata({ locale: lang, path: "/terms", title: d.title, description: d.metaDescription });
}

export default async function TermsPage({ params }: PageProps<"/[lang]/terms">) {
  const { locale, dict } = await resolveLocale(params);
  return (
    <LegalPage
      doc={dict.terms}
      crumbs={[
        { label: dict.common.home, href: localePath(locale) },
        { label: dict.terms.title, href: localePath(locale, "/terms") },
      ]}
    />
  );
}
