import { Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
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
          <div className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-ink-850 px-6 py-16 text-center sm:px-12 sm:py-20">
            <HeroThreads className="absolute inset-0 -z-10 opacity-50" intensity={0.7} />
            <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-40 mask-radial" />
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-medium text-white sm:text-5xl rtl:leading-[1.3]">{cta.title}</h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-silver-200 sm:text-lg">{cta.text}</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <ExternalButton href={whatsappLink(dict.contact.messageIntro)} size="lg" className="w-full sm:w-auto">
                  <WhatsAppIcon size={18} />
                  {cta.primary}
                </ExternalButton>
              <LinkButton href={localePath(locale, "/contact")} size="lg" variant="secondary" className="w-full sm:w-auto">
                <Mail className="size-4" aria-hidden="true" />
                {cta.secondary}
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
