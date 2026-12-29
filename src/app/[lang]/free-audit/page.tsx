import type { Metadata } from "next";
import { AuditSection } from "@/components/sections/AuditSection";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Steps } from "@/components/sections/Process";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/free-audit">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).audit;
  return pageMetadata({ locale: lang, path: "/free-audit", title: d.metaTitle, description: d.metaDescription });
}

export default async function AuditPage({ params }: PageProps<"/[lang]/free-audit">) {
  const { locale, dict } = await resolveLocale(params);
  const a = dict.audit;
  const path = localePath(locale, "/free-audit");
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: a.metaTitle,
          description: a.metaDescription,
          url: absoluteUrl(path),
          areaServed: { "@type": "Country", name: "Lebanon" },
          provider: { "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name },
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <PageHero
        eyebrow={a.eyebrow}
        title={a.title}
        subtitle={a.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.audit, href: path },
        ]}
      />
      <AuditSection dict={dict} heading={false} />
      <section className="pb-12">
        <div className="container-x">
          <SectionHeading title={a.stepsTitle} />
          <div className="mt-12">
            <Steps steps={a.steps} />
          </div>
        </div>
      </section>
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
