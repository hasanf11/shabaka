import { CalendarCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import Magnet from "@/components/reactbits/Magnet";
import { ExternalButton, LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";
import { HeroThreads } from "./HeroThreads";

export function CtaBand({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { cta } = dict.home;
  return (
    <section className="section">
      <div className="container-x">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[32px] border border-brand-200/15 bg-[radial-gradient(120%_120%_at_50%_0%,#143060_0%,#0a1c3a_55%,#071630_100%)] px-6 py-16 text-center sm:px-12 sm:py-20">
            <HeroThreads className="absolute inset-0 -z-10 opacity-70" intensity={0.8} />
            <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-40 mask-radial" />
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold text-white sm:text-5xl rtl:leading-[1.3]">{cta.title}</h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-silver-200 sm:text-lg">{cta.text}</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Magnet padding={60} magnetStrength={4} wrapperClassName="w-full sm:w-auto" innerClassName="w-full sm:w-auto">
                <ExternalButton href={whatsappLink(dict.contact.messageIntro)} size="lg" className="w-full sm:w-auto">
                  <WhatsAppIcon size={18} />
                  {cta.primary}
                </ExternalButton>
              </Magnet>
              <LinkButton href={localePath(locale, "/consultation")} size="lg" variant="secondary" className="w-full sm:w-auto">
                <CalendarCheck className="size-4" aria-hidden="true" />
                {cta.secondary}
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
