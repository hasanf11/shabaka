import { Icon } from "@/components/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Item } from "@/content/types";

export function FeatureGrid({ items, columns = 4 }: { items: Item[]; columns?: 3 | 4 }) {
  // Five items don't divide into any grid, so they get a row of two and a row of three: no empty cells.
  const five = items.length === 5;
  const cols = five ? "sm:grid-cols-2 lg:grid-cols-6" : columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";
  const span = (index: number) => (!five ? "" : index < 2 ? "lg:col-span-3" : index < 4 ? "lg:col-span-2" : "sm:col-span-2");
  return (
    <ul className={`grid gap-px overflow-hidden rounded-3xl border border-brand-200/10 bg-brand-200/10 ${cols}`}>
      {items.map((item, index) => (
        <Reveal as="li" key={item.title} delay={(index % 4) * 0.05} className={`group relative bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850 sm:p-7 ${span(index)}`}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#eef3f9,transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          {item.icon ? (
            <span className="inline-flex size-11 items-center justify-center rounded-xl border border-brand-200/15 bg-brand-400/10 text-brand-200 transition-colors duration-500 group-hover:border-brand-300/40 group-hover:text-glow">
              <Icon name={item.icon} className="size-5" strokeWidth={1.7} />
            </span>
          ) : null}
          <h3 className="mt-5 font-display text-lg font-semibold text-white">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-300">{item.text}</p>
        </Reveal>
      ))}
    </ul>
  );
}
