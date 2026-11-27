import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).privacy;
  return pageMetadata({ locale: lang, path: "/privacy", title: d.title, description: d.metaDescription });
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { locale, dict } = await resolveLocale(params);
  return (
    <LegalPage
      doc={dict.privacy}
      crumbs={[
        { label: dict.common.home, href: localePath(locale) },
        { label: dict.privacy.title, href: localePath(locale, "/privacy") },
      ]}
    />
  );
}
