import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../globals.css";
import { Analytics } from "@/components/layout/Analytics";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { JsonLd } from "@/components/ui/JsonLd";
import { getDictionary } from "@/content";
import { inter, michroma, readex, sora } from "@/lib/fonts";
import { dirOf, isLocale, locales, localePath } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    ...pageMetadata({ locale: lang, path: "/", description: dict.meta.description }),
    metadataBase: new URL(site.url),
    title: { default: dict.meta.title, template: dict.meta.template },
    applicationName: site.name,
    keywords: dict.meta.keywords,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    category: "technology",
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
    formatDetection: { telephone: false, email: false, address: false },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  const organization = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${site.url}/#organization`,
        name: site.name,
        alternateName: "شبكة",
        url: site.url,
        logo: absoluteUrl("/brand/icon-512.png"),
        image: absoluteUrl("/brand/og.jpg"),
        description: dict.meta.description,
        email: site.email,
        telephone: site.phoneE164,
        address: { "@type": "PostalAddress", addressCountry: site.country },
        areaServed: [{ "@type": "Country", name: "Lebanon" }, "Worldwide"],
        knowsAbout: ["Web development", "Interactive 3D websites", "E-commerce", "Odoo", "Business system integration", "Mobile apps"],
        knowsLanguage: ["en", "ar"],
        sameAs: [site.instagram],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: site.phoneE164,
            email: site.email,
            contactType: "sales",
            availableLanguage: ["English", "Arabic"],
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: dict.nav.services,
          itemListElement: dict.services.map((service) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: service.name, url: absoluteUrl(localePath(lang, `/services/${service.slug}`)) },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        inLanguage: lang,
        publisher: { "@id": `${site.url}/#organization` },
      },
    ],
  };

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={`${sora.variable} ${inter.variable} ${michroma.variable} ${readex.variable}`}
      suppressHydrationWarning
    >
      <body id="top" className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-silver-50 px-4 py-2 text-sm font-medium text-ink-950 focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {dict.nav.skip}
        </a>
        <Header
          locale={lang}
          labels={{
            services: dict.nav.services,
            ecommerce: dict.nav.ecommerce,
            work: dict.nav.work,
            about: dict.nav.about,
            audit: dict.nav.audit,
            contact: dict.nav.contact,
            cta: dict.nav.cta,
            menu: dict.nav.menu,
            close: dict.nav.close,
            switchTo: dict.nav.switchTo,
            switchToShort: dict.nav.switchToShort,
            main: dict.nav.main,
            home: dict.common.home,
            whatsapp: dict.common.whatsapp,
            instagram: dict.common.instagram,
          }}
        />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={lang} dict={dict} />
        <WhatsAppFab label={dict.common.chatNow} message={dict.contact.messageIntro} />
        <Analytics t={dict.consent} privacyHref={localePath(lang, "/privacy")} />
        <JsonLd data={organization} />
      </body>
    </html>
  );
}
