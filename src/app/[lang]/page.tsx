import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AuditSection } from "@/components/sections/AuditSection";
import { CtaBand } from "@/components/sections/CtaBand";
import { DashboardDemo } from "@/components/sections/DashboardDemo";
import { EcomSpotlight } from "@/components/sections/EcomSpotlight";
import { Expertise } from "@/components/sections/Expertise";
import { FaqList } from "@/components/sections/FaqList";
import { Founders } from "@/components/sections/Founders";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Scroll3D } from "@/components/sections/Scroll3D";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { Testimonials } from "@/components/sections/Testimonials";
import { FeatureGrid } from "@/components/sections/WhyUs";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata({ locale: lang, path: "/", description: getDictionary(lang).meta.description });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { locale, dict } = await resolveLocale(params);
  const home = dict.home;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <>
      <Hero locale={locale} dict={dict} />
      <Scroll3D locale={locale} dict={dict} />

      <section className="section" id="expertise">
        <div className="container-x">
          <SectionHeading eyebrow={home.expertise.eyebrow} title={home.expertise.title} subtitle={home.expertise.subtitle} />
          <div className="mt-14">
            <Expertise locale={locale} dict={dict} />
          </div>
        </div>
      </section>

      <section className="section" id="work">
        <div className="container-x">
          <SectionHeading eyebrow={home.work.eyebrow} title={home.work.title} subtitle={home.work.subtitle} />
          <div className="mt-14">
            <WorkShowcase locale={locale} dict={dict} kind="client" />
          </div>
          <div className="mt-10 flex justify-center">
            <LinkButton href={localePath(locale, "/work")} variant="secondary" size="lg" className="max-sm:h-auto! max-sm:py-3.5 max-sm:whitespace-normal">
              {home.work.more}
              <Arrow className="size-4 shrink-0" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>

      <Testimonials dict={dict} />

      <section className="section" id="services">
        <div className="container-x">
          <SectionHeading eyebrow={home.services.eyebrow} title={home.services.title} subtitle={home.services.subtitle} />
          <div className="mt-14">
            <ServicesGrid locale={locale} dict={dict} />
          </div>
        </div>
      </section>

      <EcomSpotlight locale={locale} dict={dict} />

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={home.dashboard.eyebrow} title={home.dashboard.title} subtitle={home.dashboard.subtitle} />
          <Reveal className="mt-14">
            <DashboardDemo t={dict.dashboard} />
          </Reveal>
        </div>
      </section>

      <AuditSection dict={dict} />

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={home.why.eyebrow} title={home.why.title} subtitle={home.why.subtitle} />
          <div className="mt-14">
            <FeatureGrid items={home.why.items} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={home.process.eyebrow} title={home.process.title} subtitle={home.process.subtitle} />
          <div className="mt-14">
            <Process steps={dict.process} />
          </div>
        </div>
      </section>

      <Founders dict={dict} />

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading align="start" eyebrow={home.faq.eyebrow} title={home.faq.title} className="lg:sticky lg:top-28" />
            <LinkButton href={localePath(locale, "/faq")} variant="secondary" className="mt-8">
              {home.faq.more}
              <Arrow className="size-4" aria-hidden="true" />
            </LinkButton>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={dict.faqPage.items.slice(0, 6)} />
          </div>
        </div>
      </section>

      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
