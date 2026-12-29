import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";

/** Real client quotes. Renders nothing until `testimonials.items` has some. */
export function Testimonials({ dict }: { dict: Dictionary }) {
  const t = dict.testimonials;
  if (!t.items.length) return null;
  return (
    <section className="section" id="testimonials">
      <div className="container-x">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <ul className="mt-14 flex flex-wrap justify-center gap-4">
          {t.items.map((item, index) => (
            <Reveal as="li" key={item.name + item.company} delay={(index % 3) * 0.06} className="w-full md:max-w-[26rem] md:flex-1 md:basis-80">
              <figure className="glass flex h-full flex-col rounded-3xl p-7">
                <blockquote className="flex-1 text-lg leading-relaxed text-white">“{item.quote}”</blockquote>
                <figcaption className="mt-6 border-t border-brand-200/10 pt-5">
                  <span className="block font-medium text-white">{item.name}</span>
                  <span className="mt-1 block text-sm text-silver-400">
                    {item.role}, {item.company}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
