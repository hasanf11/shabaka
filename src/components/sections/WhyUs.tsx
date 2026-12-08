import { Icon } from "@/components/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Item } from "@/content/types";

export function FeatureGrid({ items, columns = 4 }: { items: Item[]; columns?: 3 | 4 }) {
  const cols = columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`grid gap-px overflow-hidden rounded-3xl border border-brand-200/10 bg-brand-200/10 ${cols}`}>
      {items.map((item, index) => (
        <Reveal as="li" key={item.title} delay={(index % 4) * 0.05} className="group relative bg-ink-900 p-6 transition-colors duration-150 hover:bg-ink-850 sm:p-7">
          {item.icon ? (
            <span className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-silver-200">
              <Icon name={item.icon} className="size-5" strokeWidth={1.5} />
            </span>
          ) : null}
          <h3 className="mt-5 font-display text-lg font-medium text-white">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-300">{item.text}</p>
        </Reveal>
      ))}
    </ul>
  );
}
