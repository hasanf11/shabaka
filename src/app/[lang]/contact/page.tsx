import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { ContactForm } from "@/components/sections/ContactForm";
import { PageHero } from "@/components/sections/PageHero";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site, whatsappLink } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).contact;
  return pageMetadata({ locale: lang, path: "/contact", title: d.metaTitle, description: d.metaDescription });
}

function Channel({ href, icon, label, value, external }: { href: string; icon: ReactNode; label: string; value: string; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center gap-4 rounded-2xl border border-brand-200/10 bg-ink-850/50 p-4 transition-colors hover:border-brand-300/35 hover:bg-ink-800/60"
    >
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(180deg,rgb(47_169_245/0.3),rgb(18_112_187/0.15))] text-brand-100">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs text-silver-400">{label}</span>
        <span className="block truncate font-medium text-white" dir="ltr">
          {value}
        </span>
      </span>
    </a>
  );
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { locale, dict } = await resolveLocale(params);
  const c = dict.contact;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: c.metaTitle,
          url: absoluteUrl(localePath(locale, "/contact")),
          about: { "@id": `${site.url}/#organization` },
        }}
      />
      <PageHero
        eyebrow={c.eyebrow}
        title={c.title}
        subtitle={c.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.contact, href: localePath(locale, "/contact") },
        ]}
      />
      <section className="pb-24">
        <div className="container-x grid gap-8 lg:grid-cols-12">
          <Reveal className="glass rounded-[28px] p-6 sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-white">{c.formTitle}</h2>
            <p className="mt-2 text-silver-300">{c.formText}</p>
            <div className="mt-8">
              <ContactForm t={c} />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="flex flex-col gap-3 lg:col-span-5">
            <h2 className="mb-1 font-display text-xl font-semibold text-white">{c.directTitle}</h2>
            <Channel href={whatsappLink(c.messageIntro)} external icon={<WhatsAppIcon size={22} />} label={dict.common.whatsapp} value={site.phoneDisplay} />
            <Channel href={`tel:${site.phoneE164}`} icon={<Phone className="size-5" aria-hidden="true" />} label={dict.common.call} value={site.phoneDisplay} />
            <Channel href={`mailto:${site.email}`} icon={<Mail className="size-5" aria-hidden="true" />} label={dict.common.email} value={site.email} />
            <Channel href={site.instagram} external icon={<InstagramIcon size={22} />} label={dict.common.instagram} value={site.instagramHandle} />
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="flex gap-3 rounded-2xl border border-brand-200/10 p-4">
                <Clock className="mt-0.5 size-5 shrink-0 text-brand-300" aria-hidden="true" />
                <div>
                  <p className="text-xs text-silver-400">{c.hoursLabel}</p>
                  <p className="mt-0.5 text-sm text-white">{c.hours}</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-2xl border border-brand-200/10 p-4">
                <MapPin className="mt-0.5 size-5 shrink-0 text-brand-300" aria-hidden="true" />
                <div>
                  <p className="text-xs text-silver-400">{c.locationLabel}</p>
                  <p className="mt-0.5 text-sm text-white">{c.location}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
