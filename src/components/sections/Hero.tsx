import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Icon, WhatsAppIcon } from "@/components/icons";
import ShinyText from "@/components/reactbits/ShinyText";
import { LinkButton } from "@/components/ui/Button";
import { Orbit } from "@/components/ui/Orbit";
import { RotatingWords } from "@/components/ui/RotatingWords";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";
import { HeroThreads } from "./HeroThreads";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { hero, assurances } = dict.home;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="relative isolate overflow-hidden pt-[var(--header-h)]">
      {/* Background layers */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 grid-bg opacity-50 mask-fade-b" />
      <HeroThreads className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_25%_45%,rgb(7_22_48/0.85),transparent_75%)] max-lg:bg-[radial-gradient(90%_50%_at_50%_35%,rgb(7_22_48/0.9),transparent_80%)]" />
      <div aria-hidden="true" className="absolute -top-32 left-1/2 -z-10 h-[36rem] w-[60rem] max-w-[140vw] -translate-x-1/2 rounded-full bg-brand-500/15 blur-[120px]" />

      <div className="container-x grid items-center gap-12 pt-10 pb-16 sm:pt-16 lg:grid-cols-12 lg:gap-8 lg:pt-20 lg:pb-24">
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="hero-in [--d:0ms] inline-flex items-center gap-2 rounded-full border border-brand-200/15 bg-ink-800/60 px-3.5 py-1.5 backdrop-blur">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-glow opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-glow" />
            </span>
            <ShinyText text={hero.eyebrow} color="#96d6ff" shineColor="#ffffff" speed={3} className="text-xs font-medium tracking-wide sm:text-sm" />
          </div>

          <h1 className="hero-in [--d:80ms] mt-6 font-display text-[2.35rem] leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-[3.6rem] rtl:leading-[1.3] rtl:tracking-normal">
            {hero.titleLead} <span className="text-gradient">{hero.titleAccent}</span>
          </h1>

          <div className="hero-in [--d:160ms] mt-6 flex items-center gap-3 font-display text-lg text-silver-200 sm:text-xl">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-brand-300 rtl:bg-gradient-to-l" aria-hidden="true" />
            <RotatingWords words={hero.rotating} className="font-medium text-brand-200" />
          </div>

          <p className="hero-in [--d:220ms] mt-6 max-w-xl text-base leading-relaxed text-silver-300 sm:text-lg">{hero.subtitle}</p>

          <div className="hero-in [--d:300ms] mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <LinkButton href={localePath(locale, "/consultation")} size="lg" className="w-full sm:w-auto">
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
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-400/15 text-brand-300">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-in [--d:0ms] relative mx-auto w-full max-w-[22rem] sm:max-w-md lg:col-span-5 lg:max-w-none">
          <Orbit preload sizes="(min-width: 1024px) 40vw, 80vw" />
          <a
            href={whatsappLink(dict.contact.messageIntro)}
            target="_blank"
            rel="noopener noreferrer"
            className="glass absolute start-0 bottom-6 hidden items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white shadow-2xl sm:flex lg:-start-6"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-400/20 text-brand-200">
              <WhatsAppIcon size={18} />
            </span>
            <span className="flex flex-col">
              <span className="font-medium">{dict.contact.replyTitle}</span>
              <span className="text-xs text-silver-300">{dict.contact.replyText}</span>
            </span>
          </a>
        </div>
      </div>

      {/* What every client gets */}
      <div className="container-x pb-16 lg:pb-24">
        <ul className="grid gap-px overflow-hidden rounded-3xl border border-brand-200/10 bg-brand-200/10 sm:grid-cols-2 lg:grid-cols-4">
          {assurances.map((item) => (
            <li key={item.title} className="flex items-start gap-3.5 bg-ink-900 p-5 sm:p-6">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-400/15 text-brand-200">
                {item.icon ? <Icon name={item.icon} className="size-5" strokeWidth={1.7} /> : null}
              </span>
              <span>
                <span className="block font-display font-semibold text-white">{item.title}</span>
                <span className="mt-1 block text-sm leading-snug text-silver-300">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
