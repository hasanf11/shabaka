import type { Metadata } from "next";
import { Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { LeadForm } from "@/components/sections/LeadForm";
import { PageHero } from "@/components/sections/PageHero";
import { ExternalButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/consultation">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).booking;
  return pageMetadata({ locale: lang, path: "/consultation", title: d.metaTitle, description: d.metaDescription });
}

export default async function ConsultationPage({ params }: PageProps<"/[lang]/consultation">) {
  const { locale, dict } = await resolveLocale(params);
  const b = dict.booking;
  return (
    <>
      <PageHero
        eyebrow={b.eyebrow}
        title={b.title}
        subtitle={b.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: b.eyebrow, href: localePath(locale, "/consultation") },
        ]}
      />
      <section className="pb-24">
        <div className="container-x grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="glass rounded-[28px] p-5 sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-white">{b.formTitle}</h2>
            <p className="mt-2 text-silver-300">{b.formText}</p>
            <div className="mt-8">
              <LeadForm kind="booking" copy={b} t={dict.leadForm} />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="rounded-[28px] border border-brand-200/10 bg-ink-850/50 p-6 sm:p-8 lg:sticky lg:top-28 lg:col-span-5">
            <h2 className="font-display text-xl font-semibold text-white">{b.expectTitle}</h2>
            <ul className="mt-6 flex flex-col gap-4">
              {b.expect.map((item) => (
                <li key={item} className="flex items-start gap-3 text-silver-100">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-400/20 text-brand-200">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-brand-200/10 pt-6">
              <p className="text-sm text-silver-300">{dict.contact.directTitle}</p>
              <ExternalButton href={whatsappLink(b.messageIntro)} variant="secondary" className="mt-4 w-full">
                <WhatsAppIcon size={18} />
                {dict.common.chatNow}
              </ExternalButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
