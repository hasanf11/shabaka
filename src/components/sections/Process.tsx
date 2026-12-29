import { Reveal } from "@/components/ui/Reveal";

/** Three numbered steps side by side (Process shows five on one line). */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {steps.map((step, index) => (
        <Reveal as="li" key={step.title} delay={index * 0.06} className="rounded-3xl border border-brand-200/10 bg-ink-850/50 p-6 sm:p-7">
          <span className="font-brand text-sm text-brand-300" dir="ltr">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-4 font-display text-lg font-semibold text-white">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-300">{step.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}

export function Process({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <div aria-hidden="true" className="absolute top-7 right-[10%] left-[10%] hidden h-px bg-[linear-gradient(90deg,transparent,rgb(194_205_219/0.5),transparent)] lg:block" />
      {steps.map((step, index) => (
        <Reveal as="li" key={step.title} delay={index * 0.08} className="relative flex flex-col items-start rounded-3xl border border-brand-200/10 bg-ink-850/50 p-6 lg:items-center lg:border-0 lg:bg-transparent lg:p-2 lg:text-center">
          <span className="relative inline-flex size-14 items-center justify-center rounded-2xl border border-brand-300/30 bg-ink-900 font-brand text-lg text-white shadow-[0_0_30px_-6px_rgb(174_188_207/0.6)]" dir="ltr">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-5 font-display text-lg font-semibold text-white">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-300">{step.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}
