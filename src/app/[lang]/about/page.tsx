import type { Metadata } from "next";
import { Check } from "lucide-react";
import Image from "next/image";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Process } from "@/components/sections/Process";
import { Founders } from "@/components/sections/Founders";
import { FeatureGrid } from "@/components/sections/WhyUs";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Wordmark } from "@/components/ui/Wordmark";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).about;
  return pageMetadata({ locale: lang, path: "/about", title: d.metaTitle, description: d.metaDescription });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { locale, dict } = await resolveLocale(params);
  const a = dict.about;
  return (
    <>
      <PageHero
        eyebrow={a.eyebrow}
        title={a.title}
        subtitle={a.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.about, href: localePath(locale, "/about") },
        ]}
      />

      <section className="pb-20 md:pb-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">{a.storyTitle}</h2>
            <div className="mt-6 flex flex-col gap-5 text-base leading-relaxed text-silver-300 sm:text-lg">
              {a.story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative overflow-hidden rounded-[28px] border border-brand-200/15 bg-[radial-gradient(100%_100%_at_50%_0%,#143060,#071630)] p-8 sm:p-12">
            <div aria-hidden="true" className="absolute inset-0 grid-bg opacity-40 mask-radial" />
            <div className="relative mx-auto aspect-square w-full max-w-xs">
              <div aria-hidden="true" className="absolute inset-[15%] rounded-full bg-brand-500/30 blur-[60px]" />
              <Image src="/brand/globe-web.webp" alt="" fill sizes="320px" className="object-contain" />
            </div>
            <div className="relative mt-6 text-center text-2xl sm:text-3xl">
              <Wordmark />
            </div>
            <h3 className="relative mt-8 font-display text-xl font-semibold text-white">{a.nameTitle}</h3>
            <p className="relative mt-3 leading-relaxed text-silver-300">{a.nameText}</p>
          </Reveal>
        </div>
      </section>

      <Founders dict={dict} />

      <section className="section border-t border-brand-200/10">
        <div className="container-x">
          <SectionHeading title={a.valuesTitle} />
          <div className="mt-14">
            <FeatureGrid items={a.values} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <Reveal className="glass mx-auto max-w-4xl rounded-[28px] p-8 sm:p-12">
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">{a.promiseTitle}</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {a.promises.map((p) => (
                <li key={p} className="flex items-start gap-3 text-silver-100">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-400/20 text-brand-200">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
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
