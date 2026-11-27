import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { FaqList } from "@/components/sections/FaqList";
import { PageHero } from "@/components/sections/PageHero";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).faqPage;
  return pageMetadata({ locale: lang, path: "/faq", title: d.metaTitle, description: d.metaDescription });
}

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { locale, dict } = await resolveLocale(params);
  const f = dict.faqPage;
  return (
    <>
      <PageHero
        eyebrow={f.eyebrow}
        title={f.title}
        subtitle={f.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.faq, href: localePath(locale, "/faq") },
        ]}
      />
      <section className="pb-12">
        <div className="container-x max-w-4xl">
          <FaqList items={f.items} schema />
        </div>
      </section>
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
