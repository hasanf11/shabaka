import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";

/** The three things that set us apart: 3D websites, custom development, integrations. */
export function Expertise({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {dict.home.expertise.items.map((item, index) => (
        <Reveal as="li" key={item.title} delay={index * 0.06}>
          <Link
            href={localePath(locale, item.href)}
            className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-200/15 bg-[linear-gradient(180deg,rgb(20_48_96/0.55),rgb(7_22_48/0.6))] p-7 transition-colors duration-500 hover:border-brand-300/40 sm:p-8"
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#48e3fa,transparent)] opacity-60" />
            {item.icon ? (
              <span className="inline-flex size-13 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#2fa9f5,#1270bb)] text-white shadow-[0_12px_30px_-10px_rgb(47_169_245/0.8)]">
                <Icon name={item.icon} className="size-6" strokeWidth={1.7} />
              </span>
            ) : null}
            <h3 className="mt-6 font-display text-xl font-semibold text-white sm:text-2xl">{item.title}</h3>
            <p className="mt-3 leading-relaxed text-silver-300">{item.text}</p>
            <ul className="mt-6 flex flex-col gap-2.5">
              {item.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-silver-100">
                  <Check className="mt-0.5 size-4 shrink-0 text-glow" strokeWidth={2.5} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-brand-300 transition-colors group-hover:text-white">
              {item.cta}
              <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
