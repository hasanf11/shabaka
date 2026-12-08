import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icons";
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
              <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-ink-850/60 p-7 transition-colors duration-150 group-hover:border-white/20 group-hover:bg-ink-850 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-silver-200">
                    <Icon name={service.icon} className="size-5" strokeWidth={1.5} />
                  </span>
                  {service.slug === "ecommerce" ? (
                    <span className="text-xs text-silver-400">{dict.common.featured}</span>
                  ) : null}
                </div>
                <h3 className="mt-6 font-display text-xl font-medium text-white sm:text-2xl">{service.name}</h3>
                <p className="mt-3 leading-relaxed text-silver-300">{service.short}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {service.tags.slice(0, 4).map((tag) => (
                    <li key={tag} className="rounded-full border border-white/10 px-3 py-1 text-xs text-silver-300">
                      {tag}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-brand-300 transition-colors group-hover:text-white">
                  {dict.common.learnMore}
                  <Arrow className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
