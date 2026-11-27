import { Icon } from "@/components/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { FeatureGroup } from "@/content/types";

export function StoreFeatures({ groups }: { groups: FeatureGroup[] }) {
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      {groups.map((group, groupIndex) => (
        <div key={group.id} id={group.id} className="grid scroll-mt-28 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <Reveal className="lg:sticky lg:top-28">
              <span className="font-brand text-sm text-brand-300" dir="ltr">
                {String(groupIndex + 1).padStart(2, "0")}
              </span>
              <div className="mt-4 flex items-center gap-3">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#2fa9f5,#1270bb)] text-white shadow-[0_12px_30px_-10px_rgb(47_169_245/0.8)]">
                  <Icon name={group.icon} className="size-6" strokeWidth={1.7} />
                </span>
                <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">{group.title}</h3>
              </div>
              <p className="mt-4 text-silver-300">{group.text}</p>
            </Reveal>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {group.items.map((item, index) => (
              <Reveal as="li" key={item.title} delay={(index % 2) * 0.05} className="group flex gap-4 rounded-2xl border border-brand-200/10 bg-ink-850/50 p-5 transition-colors duration-500 hover:border-brand-300/30 hover:bg-ink-800/60">
                {item.icon ? (
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-400/10 text-brand-200 transition-colors group-hover:text-glow">
                    <Icon name={item.icon} className="size-5" strokeWidth={1.7} />
                  </span>
                ) : null}
                <div>
                  <h4 className="font-medium text-white">{item.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-silver-300">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
