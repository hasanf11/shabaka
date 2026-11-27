import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";

export function ServicesGrid({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
      {dict.services.map((service, index) => {
        const featured = service.slug === "ecommerce" || service.slug === "websites";
        return (
          <Reveal key={service.slug} delay={index * 0.06} className={featured ? "lg:col-span-3" : "lg:col-span-3"}>
            <Link href={localePath(locale, `/services/${service.slug}`)} className="group block h-full rounded-3xl">
              <SpotlightCard
                spotlightColor="rgba(94, 192, 255, 0.9)"
                intensity={0.12}
                spotlightSize={320}
                className="flex! h-full flex-col rounded-3xl! p-7! sm:p-8!"
                style={
                  {
                    "--spotlight-card-surface": "rgb(13 35 71 / 0.55)",
                    "--spotlight-card-border": "rgb(150 214 255 / 0.12)",
                  } as CSSProperties
                }
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-brand-200/15 bg-[linear-gradient(180deg,rgb(47_169_245/0.25),rgb(18_112_187/0.1))] text-brand-200">
                    <Icon name={service.icon} className="size-6" strokeWidth={1.6} />
                  </span>
                  {service.slug === "ecommerce" ? (
                    <span className="rounded-full border border-glow/30 bg-glow/10 px-3 py-1 text-xs font-medium text-glow">{dict.common.featured}</span>
                  ) : null}
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold text-white sm:text-2xl">{service.name}</h3>
                <p className="mt-3 leading-relaxed text-silver-300">{service.short}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {service.tags.slice(0, 4).map((tag) => (
                    <li key={tag} className="rounded-full border border-brand-200/10 bg-ink-900/50 px-3 py-1 text-xs text-silver-200">
                      {tag}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-brand-300 transition-colors group-hover:text-white">
                  {dict.common.learnMore}
                  <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </SpotlightCard>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
