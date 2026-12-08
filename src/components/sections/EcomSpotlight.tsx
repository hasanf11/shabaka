import { ArrowLeft, ArrowRight, Check, FileSpreadsheet, PackageCheck, TrendingUp } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { PhoneShot } from "@/components/ui/ProjectMockup";
import { Reveal } from "@/components/ui/Reveal";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";

export function EcomSpotlight({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { spotlight } = dict.home;
  const d = dict.dashboard;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <section className="section relative overflow-hidden">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="flex flex-col items-start">
          <Eyebrow>{spotlight.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl leading-[1.1] font-medium tracking-tight text-white sm:text-4xl md:text-5xl rtl:leading-[1.3] rtl:tracking-normal">
            {spotlight.title}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-silver-300 sm:text-lg">{spotlight.subtitle}</p>
          <ul className="mt-8 grid w-full gap-3 sm:grid-cols-2">
            {spotlight.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-3 text-sm text-silver-100">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-300" strokeWidth={1.75} aria-hidden="true" />
                {bullet}
              </li>
            ))}
          </ul>
          <LinkButton href={localePath(locale, "/services/ecommerce")} size="lg" className="mt-10">
            {spotlight.cta}
            <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
          </LinkButton>
        </Reveal>

        <Reveal delay={0.1} className="relative mx-auto w-full max-w-[19rem] sm:max-w-[21rem]">
          <PhoneShot slug="jadeer-organics" name="Ja'deer Organics" className="relative" />

          <div className="absolute border border-white/10 bg-ink-850 top-[12%] -start-4 flex items-center gap-3 rounded-2xl px-3.5 py-3 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)] sm:-start-24">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <PackageCheck className="size-4" aria-hidden="true" />
            </span>
            <div className="text-xs">
              <p className="font-semibold text-white">
                {d.newOrder} <span dir="ltr">#1048</span>
              </p>
              <p className="text-silver-300" dir="ltr">
                +$84
              </p>
            </div>
          </div>

          <div className="absolute border border-white/10 bg-ink-850 top-[46%] -end-4 flex items-center gap-3 rounded-2xl px-3.5 py-3 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)] sm:-end-20">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-400/20 text-brand-200">
              <TrendingUp className="size-4" aria-hidden="true" />
            </span>
            <div className="text-xs">
              <p className="font-semibold text-white">{d.kpis.revenue}</p>
              <p className="text-emerald-300" dir="ltr">
                +18.2%
              </p>
            </div>
          </div>

          <div className="absolute border border-white/10 bg-ink-850 bottom-[10%] -start-2 flex items-center gap-3 rounded-2xl px-3.5 py-3 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)] sm:-start-16">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <FileSpreadsheet className="size-4" aria-hidden="true" />
            </span>
            <div className="text-xs">
              <p className="font-semibold text-white">{d.importExcel}</p>
              <p className="text-silver-300">
                <span dir="ltr">240</span> {d.imported}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
