import { Suspense } from "react";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, WhatsAppIcon } from "@/components/icons";
import { CtaBand } from "@/components/sections/CtaBand";
import { DashboardDemo } from "@/components/sections/DashboardDemo";
import { FaqList } from "@/components/sections/FaqList";
import { PageHero } from "@/components/sections/PageHero";
import { Process } from "@/components/sections/Process";
import { StoreFeatures } from "@/components/sections/StoreFeatures";
import { FeatureGrid } from "@/components/sections/WhyUs";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { ExternalButton, LinkButton } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary, serviceSlugs } from "@/content";
import { isLocale, locales, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site, whatsappLink } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((lang) => serviceSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const service = getDictionary(lang).services.find((s) => s.slug === slug);
  if (!service) return {};
  return pageMetadata({ locale: lang, path: `/services/${slug}`, title: service.metaTitle, description: service.metaDescription });
}

export default function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

async function ServiceContent({ params }: Pick<PageProps<"/[lang]/services/[slug]">, "params">) {
  const { locale, dict } = await resolveLocale(params);
  const { slug } = await params;
  const service = dict.services.find((s) => s.slug === slug);
  if (!service) notFound();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const isStore = service.slug === "ecommerce";
  // our client projects are websites; the store and booking work so far is our own concepts
  const workKind = service.slug === "websites" ? "client" : isStore ? "concept" : null;
  const others = dict.services.filter((s) => s.slug !== service.slug);
  const url = absoluteUrl(localePath(locale, `/services/${service.slug}`));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.name,
          description: service.metaDescription,
          serviceType: service.name,
          url,
          areaServed: [{ "@type": "Country", name: "Lebanon" }, "Worldwide"],
          availableLanguage: ["en", "ar"],
          provider: { "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name },
        }}
      />
      <PageHero
        eyebrow={service.tagline}
        title={service.heroTitle}
        subtitle={service.heroText}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.services, href: localePath(locale, "/services") },
          { label: service.name, href: localePath(locale, `/services/${service.slug}`) },
        ]}
      >
        <ul className="flex flex-wrap gap-2">
          {service.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-brand-200/15 bg-ink-800/50 px-3.5 py-1.5 text-sm text-silver-100">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ExternalButton href={whatsappLink(`${dict.contact.messageIntro} (${service.name})`)} size="lg" className="w-full sm:w-auto">
            <WhatsAppIcon size={18} />
            {dict.common.startProject}
          </ExternalButton>
          <LinkButton href={localePath(locale, "/consultation")} variant="secondary" size="lg" className="w-full sm:w-auto">
            {dict.common.bookCall}
          </LinkButton>
        </div>
      </PageHero>

      {isStore ? (
        <>
          <section className="pb-20 md:pb-28">
            <div className="container-x">
              <SectionHeading eyebrow={dict.storeFeatures.demoEyebrow} title={dict.storeFeatures.demoTitle} subtitle={dict.storeFeatures.demoSubtitle} />
              <Reveal className="mt-14">
                <DashboardDemo t={dict.dashboard} />
              </Reveal>
            </div>
          </section>
          <section className="section border-t border-brand-200/10">
            <div className="container-x">
              <SectionHeading eyebrow={dict.storeFeatures.eyebrow} title={dict.storeFeatures.title} subtitle={dict.storeFeatures.subtitle} />
              <div className="mt-16">
                <StoreFeatures groups={dict.storeFeatures.groups} />
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="pb-20 md:pb-28">
          <div className="container-x">
            <SectionHeading eyebrow={dict.common.whatYouGet} title={service.tagline} />
            <div className="mt-14">
              <FeatureGrid items={service.features} columns={3} />
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-x grid gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-3xl p-7 sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-white">{dict.common.included}</h2>
            <ul className="mt-6 flex flex-col gap-3.5">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-silver-100">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-400/20 text-brand-200">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="glass rounded-3xl p-7 sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-white">{dict.common.idealFor}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {service.idealFor.map((item) => (
                <li key={item} className="rounded-2xl border border-brand-200/10 bg-ink-900/50 px-4 py-3.5 text-sm text-silver-100">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {workKind ? (
        <section className="section">
          <div className="container-x">
            {workKind === "client" ? (
              <SectionHeading eyebrow={dict.home.work.eyebrow} title={dict.home.work.title} subtitle={dict.home.work.subtitle} />
            ) : (
              <SectionHeading title={dict.workPage.groups.concept.title} subtitle={dict.workPage.groups.concept.text} />
            )}
            <div className="mt-14">
              <WorkShowcase locale={locale} dict={dict} kind={workKind} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={dict.home.process.eyebrow} title={dict.home.process.title} />
          <div className="mt-14">
            <Process steps={dict.process} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading align="start" eyebrow={dict.faqPage.eyebrow} title={dict.common.questions} />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={service.faqs} schema />
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="container-x">
          <h2 className="font-display text-xl font-semibold text-white">{dict.common.allServices}</h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={localePath(locale, `/services/${other.slug}`)}
                  className="group flex h-full items-center gap-4 rounded-2xl border border-brand-200/10 bg-ink-850/50 p-5 transition-colors hover:border-brand-300/30 hover:bg-ink-800/60"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-400/10 text-brand-200">
                    <Icon name={other.icon} className="size-5" strokeWidth={1.7} />
                  </span>
                  <span className="flex-1 font-medium text-white">{other.name}</span>
                  <Arrow className="size-4 text-silver-400 transition-transform group-hover:translate-x-1 group-hover:text-white rtl:group-hover:-translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
