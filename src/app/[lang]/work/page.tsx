import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { JsonLd } from "@/components/ui/JsonLd";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).workPage;
  return pageMetadata({ locale: lang, path: "/work", title: d.metaTitle, description: d.metaDescription });
}

export default async function WorkPage({ params }: PageProps<"/[lang]/work">) {
  const { locale, dict } = await resolveLocale(params);
  const page = dict.workPage;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: page.metaTitle,
          itemListElement: dict.projects.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(localePath(locale, `/work/${p.slug}`)),
            name: p.name,
          })),
        }}
      />
      <PageHero
        eyebrow={page.eyebrow}
        title={page.title}
        subtitle={page.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.work, href: localePath(locale, "/work") },
        ]}
      />
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <WorkShowcase locale={locale} dict={dict} />
        </div>
      </section>
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
