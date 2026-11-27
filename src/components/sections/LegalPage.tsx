import type { Crumb } from "@/components/ui/Breadcrumbs";
import type { LegalDoc } from "@/content/types";
import { PageHero } from "./PageHero";

export function LegalPage({ doc, crumbs }: { doc: LegalDoc; crumbs: Crumb[] }) {
  return (
    <>
      <PageHero title={doc.title} subtitle={doc.intro} crumbs={crumbs}>
        <p className="text-sm text-silver-400">{doc.updated}</p>
      </PageHero>
      <section className="pb-24">
        <div className="container-x max-w-3xl">
          <div className="flex flex-col gap-10">
            {doc.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">{section.heading}</h2>
                {section.body.map((p) => (
                  <p key={p} className="mt-3 leading-relaxed text-silver-300">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
