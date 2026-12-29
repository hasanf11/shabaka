import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";

/** The founders and their experience. Renders nothing until `founders.items` has some. */
export function Founders({ dict }: { dict: Dictionary }) {
  const t = dict.founders;
  if (!t.items.length) return null;
  return (
    <section className="section" id="founders">
      <div className="container-x">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <ul className="mt-14 flex flex-wrap justify-center gap-4">
          {t.items.map((person, index) => (
            <Reveal as="li" key={person.name} delay={index * 0.06} className="glass flex w-full flex-col items-start rounded-3xl p-7 sm:p-8 md:max-w-[34rem] md:flex-1 md:basis-96">
              <h3 className="font-display text-2xl font-semibold text-white">{person.name}</h3>
              <p className="mt-1 text-brand-200">{person.role}</p>
              <p className="mt-5 leading-relaxed text-silver-300">{person.bio}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {person.expertise.map((skill) => (
                  <li key={skill} className="rounded-full border border-brand-200/15 bg-ink-900/50 px-3.5 py-1.5 text-sm text-silver-100">
                    {skill}
                  </li>
                ))}
              </ul>
              {person.linkedin ? (
                <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-sm text-brand-300 hover:text-white">
                  LinkedIn
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </a>
              ) : null}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
