import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Process } from "@/components/sections/Process";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { StoreFeatures } from "@/components/sections/StoreFeatures";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).servicesPage;
  return pageMetadata({ locale: lang, path: "/services", title: d.metaTitle, description: d.metaDescription });
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { locale, dict } = await resolveLocale(params);
  const page = dict.servicesPage;
  return (
    <>
      <PageHero
        eyebrow={page.eyebrow}
        title={page.title}
        subtitle={page.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.services, href: localePath(locale, "/services") },
        ]}
      />
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <ServicesGrid locale={locale} dict={dict} />
        </div>
      </section>
      <section className="section border-t border-brand-200/10">
        <div className="container-x">
          <SectionHeading eyebrow={dict.storeFeatures.eyebrow} title={dict.storeFeatures.title} subtitle={dict.storeFeatures.subtitle} />
          <div className="mt-16">
            <StoreFeatures groups={dict.storeFeatures.groups.slice(0, 2)} />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={dict.home.process.eyebrow} title={dict.home.process.title} subtitle={dict.home.process.subtitle} />
          <div className="mt-14">
            <Process steps={dict.process} />
          </div>
        </div>
      </section>
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
