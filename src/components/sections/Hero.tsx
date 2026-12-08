import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import { WhatsAppIcon } from "@/components/icons";
import CountUp from "@/components/reactbits/CountUp";
import { LinkButton } from "@/components/ui/Button";
import { RotatingWords } from "@/components/ui/RotatingWords";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";
import { HeroThreads } from "./HeroThreads";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { hero, stats } = dict.home;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="relative isolate overflow-hidden pt-[var(--header-h)]">
      {/* Background layers */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 grid-bg opacity-50 mask-fade-b" />
      <HeroThreads className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_25%_45%,rgb(7_22_48/0.85),transparent_75%)] max-lg:bg-[radial-gradient(90%_50%_at_50%_35%,rgb(7_22_48/0.9),transparent_80%)]" />

      <div className="container-x grid items-center gap-12 pt-10 pb-16 sm:pt-16 lg:grid-cols-12 lg:gap-8 lg:pt-20 lg:pb-24">
        <div className="flex flex-col items-start lg:col-span-7">
          <Eyebrow className="hero-in [--d:0ms]">{hero.eyebrow}</Eyebrow>

          <h1 className="hero-in [--d:80ms] mt-6 font-display text-[2.6rem] leading-[1.04] font-medium tracking-tight text-white sm:text-6xl lg:text-[4.4rem] rtl:leading-[1.25] rtl:tracking-normal">
            {hero.titleLead} <span className="text-brand-300">{hero.titleAccent}</span>
            <br className="hidden sm:block" /> {hero.titleTail}
          </h1>

          <div className="hero-in [--d:160ms] mt-6 flex items-center gap-3 font-display text-lg text-silver-200 sm:text-xl">
            <span className="h-px w-8 bg-brand-300/60" aria-hidden="true" />
            <RotatingWords words={hero.rotating} className="font-medium text-brand-200" />
          </div>

          <p className="hero-in [--d:220ms] mt-6 max-w-xl text-base leading-relaxed text-silver-300 sm:text-lg">{hero.subtitle}</p>

          <div className="hero-in [--d:300ms] mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <LinkButton href={localePath(locale, "/contact")} size="lg" className="w-full sm:w-auto">
              {hero.primary}
              <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
            </LinkButton>
            <LinkButton href={localePath(locale, "/work")} size="lg" variant="secondary" className="w-full sm:w-auto">
              {hero.secondary}
            </LinkButton>
          </div>

          <ul className="hero-in [--d:380ms] mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-silver-300">
            {hero.points.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Check className="size-4 text-brand-300" strokeWidth={1.75} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-in [--d:200ms] relative mx-auto w-full max-w-[22rem] sm:max-w-md lg:col-span-5 lg:max-w-none">
          <HeroGlobe />
          <a
            href={whatsappLink(dict.contact.messageIntro)}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute start-0 bottom-6 hidden items-center gap-3 rounded-2xl border border-white/10 bg-ink-850 px-4 py-3 text-sm text-white shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)] transition-colors hover:border-white/20 sm:flex lg:-start-6"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-white/5 text-silver-200">
              <WhatsAppIcon size={18} />
            </span>
            <span className="flex flex-col">
              <span className="font-medium">{dict.contact.replyTitle}</span>
              <span className="text-xs text-silver-300">{dict.contact.replyText}</span>
            </span>
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="container-x pb-16 lg:pb-24">
        <dl className="grid grid-cols-2 overflow-hidden rounded-3xl border border-white/10 bg-ink-850/60 md:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`flex flex-col gap-1.5 p-5 sm:p-7 ${index % 2 === 1 ? "border-s border-brand-200/10" : ""} ${index > 1 ? "border-t border-brand-200/10 md:border-t-0" : ""} ${index === 2 ? "md:border-s" : ""}`}
            >
              <dt className="order-2 text-xs leading-snug text-silver-300 sm:text-sm">{stat.label}</dt>
              <dd className="order-1 font-display text-3xl font-medium text-white sm:text-4xl" dir="ltr">
                <CountUp to={stat.value} duration={2.2} className="tabular-nums" />
                <span className="text-brand-300">{stat.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function HeroGlobe() {
  return (
    <div className="relative aspect-square w-full">
      <div aria-hidden="true" className="absolute inset-[-4%] rounded-full border border-white/[0.06]" />
      <div className="absolute inset-[6%]">
        <Image
          src="/brand/globe.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 40vw, 80vw"
          className="object-contain mix-blend-screen [mask-image:radial-gradient(closest-side,#000_82%,transparent)]"
        />
      </div>
    </div>
  );
}
