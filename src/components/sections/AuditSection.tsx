import { Icon } from "@/components/icons";
import { LeadForm } from "@/components/sections/LeadForm";
import { Reveal } from "@/components/ui/Reveal";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";

/** Free digital business audit: what we check, and the request form. */
export function AuditSection({ dict, heading = true }: { dict: Dictionary; heading?: boolean }) {
  const a = dict.audit;
  const Title = heading ? "h3" : "h2";
  return (
    <section id="audit" className={heading ? "section relative scroll-mt-16 overflow-hidden" : "relative pb-20 md:pb-28"}>
      <div className="container-x">
        <div className="relative grid gap-10 overflow-hidden rounded-[32px] border border-brand-200/15 bg-[radial-gradient(120%_120%_at_0%_0%,#143060_0%,#0a1c3a_50%,#071630_100%)] p-5 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
          <div aria-hidden="true" className="absolute inset-0 grid-bg opacity-30 mask-radial" />
          <Reveal className="relative flex flex-col items-start lg:col-span-6">
            {heading ? (
              <>
                <Eyebrow>{a.eyebrow}</Eyebrow>
                <h2 className="mt-5 font-display text-3xl leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl rtl:leading-[1.35] rtl:tracking-normal">{a.title}</h2>
                <p className="mt-5 leading-relaxed text-silver-200 sm:text-lg">{a.subtitle}</p>
              </>
            ) : null}
            <Title className={`text-sm font-semibold text-brand-200 ${heading ? "mt-9" : "font-display text-2xl text-white"}`}>{a.checksTitle}</Title>
            <ul className="mt-5 grid w-full gap-x-6 gap-y-5 sm:grid-cols-2">
              {a.checks.map((item) => (
                <li key={item.title} className="flex gap-3.5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-400/15 text-brand-200">
                    {item.icon ? <Icon name={item.icon} className="size-5" strokeWidth={1.7} /> : null}
                  </span>
                  <span>
                    <span className="block font-medium text-white">{item.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-silver-300">{item.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="relative rounded-[24px] border border-brand-200/15 bg-ink-900/70 p-5 sm:p-8 lg:col-span-6">
            <Title className="font-display text-2xl font-semibold text-white">{a.formTitle}</Title>
            <p className="mt-2 text-silver-300">{a.formText}</p>
            <div className="mt-7">
              <LeadForm kind="audit" copy={a} t={dict.leadForm} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
