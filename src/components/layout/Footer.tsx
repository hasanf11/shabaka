import { ArrowUp, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { CookieSettings } from "@/components/layout/Analytics";
import { Wordmark } from "@/components/ui/Wordmark";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";
import { site, whatsappLink } from "@/lib/site";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { footer, nav, common } = dict;
  const year = 2026;

  const explore = [
    { href: localePath(locale), label: common.home },
    { href: localePath(locale, "/work"), label: nav.work },
    { href: localePath(locale, "/about"), label: nav.about },
    { href: localePath(locale, "/free-audit"), label: nav.audit },
    { href: localePath(locale, "/consultation"), label: dict.booking.eyebrow },
    { href: localePath(locale, "/faq"), label: nav.faq },
    { href: localePath(locale, "/contact"), label: nav.contact },
  ];

  const contacts = [
    { href: whatsappLink(), label: site.phoneDisplay, icon: <WhatsAppIcon size={18} />, external: true, ltr: true, name: common.whatsapp },
    { href: `tel:${site.phoneE164}`, label: site.phoneDisplay, icon: <Phone className="size-[18px]" aria-hidden="true" />, ltr: true, name: common.call },
    { href: `mailto:${site.email}`, label: site.email, icon: <Mail className="size-[18px]" aria-hidden="true" />, ltr: true, name: common.email },
    { href: site.instagram, label: site.instagramHandle, icon: <InstagramIcon size={18} />, external: true, ltr: true, name: common.instagram },
  ];

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-brand-200/10 bg-ink-950/60">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#2fa9f5,#48e3fa,#2fa9f5,transparent)] opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] max-w-full -translate-x-1/2 rounded-full bg-brand-500/10 blur-3xl" />

      <div className="container-x relative grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12 md:py-20">
        <div className="col-span-2 md:col-span-4">
          <Link href={localePath(locale)} aria-label={site.name} className="inline-block text-xl">
            <Wordmark />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-silver-300">{footer.tagline}</p>
          <div className="mt-6 flex gap-2">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label={common.whatsapp} className="inline-flex size-10 items-center justify-center rounded-full border border-brand-200/15 text-silver-100 transition-colors hover:border-brand-300/50 hover:text-white">
              <WhatsAppIcon size={18} />
            </a>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label={common.instagram} className="inline-flex size-10 items-center justify-center rounded-full border border-brand-200/15 text-silver-100 transition-colors hover:border-brand-300/50 hover:text-white">
              <InstagramIcon size={18} />
            </a>
            <a href={`mailto:${site.email}`} aria-label={common.email} className="inline-flex size-10 items-center justify-center rounded-full border border-brand-200/15 text-silver-100 transition-colors hover:border-brand-300/50 hover:text-white">
              <Mail className="size-[18px]" aria-hidden="true" />
            </a>
          </div>
        </div>

        <nav aria-label={footer.servicesTitle} className="md:col-span-3">
          <h2 className="text-sm font-semibold text-white">{footer.servicesTitle}</h2>
          <ul className="mt-4 space-y-3">
            {dict.services.map((service) => (
              <li key={service.slug}>
                <Link href={localePath(locale, `/services/${service.slug}`)} className="text-sm text-silver-300 transition-colors hover:text-white">
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={footer.explore} className="md:col-span-2">
          <h2 className="text-sm font-semibold text-white">{footer.explore}</h2>
          <ul className="mt-4 space-y-3">
            {explore.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-silver-300 transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 md:col-span-3">
          <h2 className="text-sm font-semibold text-white">{footer.contactTitle}</h2>
          <ul className="mt-4 space-y-3">
            {contacts.map((item) => (
              <li key={item.name}>
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group inline-flex items-center gap-3 text-sm text-silver-300 transition-colors hover:text-white"
                >
                  <span className="text-brand-300">{item.icon}</span>
                  <span className="sr-only">{item.name}: </span>
                  <span dir={item.ltr ? "ltr" : undefined}>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative border-t border-brand-200/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-silver-400 sm:flex-row">
          <p>
            &copy; {year} {site.name}. {footer.rights}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <Link href={localePath(locale, "/privacy")} className="transition-colors hover:text-white">
              {footer.privacy}
            </Link>
            <Link href={localePath(locale, "/terms")} className="transition-colors hover:text-white">
              {footer.terms}
            </Link>
            <CookieSettings label={dict.consent.change} />
            <a href="#top" className="inline-flex items-center gap-1 transition-colors hover:text-white">
              <ArrowUp className="size-3.5" aria-hidden="true" />
              {footer.backToTop}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
