import { Plus } from "lucide-react";
import { JsonLd } from "@/components/ui/JsonLd";
import type { QA } from "@/content/types";

export function FaqList({ items, schema = false }: { items: QA[]; schema?: boolean }) {
  return (
    <>
      {schema ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          }}
        />
      ) : null}
      <div className="divide-y divide-brand-200/10 overflow-hidden rounded-3xl border border-brand-200/10 bg-ink-850/40">
        {items.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-start transition-colors hover:bg-ink-800/40 sm:px-7 [&::-webkit-details-marker]:hidden">
              <span className="font-display text-base font-medium text-white sm:text-lg">{item.q}</span>
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-200/15 text-brand-200 transition-transform duration-300 group-open:rotate-45 group-open:border-brand-300/40">
                <Plus className="size-4" aria-hidden="true" />
              </span>
            </summary>
            <div className="px-5 pb-6 text-silver-300 sm:px-7">
              <p className="max-w-3xl leading-relaxed">{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
