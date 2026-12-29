import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Testimonials } from "@/components/sections/Testimonials";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { buttonClass } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/content";
import type { ProjectKind } from "@/content/types";
import { isLocale, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

const GROUPS: ProjectKind[] = ["client", "concept"];

export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang).workPage;
  return pageMetadata({ locale: lang, path: "/work", title: d.metaTitle, description: d.metaDescription });
}

export default async function WorkPage({ params }: PageProps<"/[lang]/work">) {
  const { locale, dict } = await resolveLocale(params);
  const page = dict.workPage;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: page.metaTitle,
          itemListElement: dict.projects.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(localePath(locale, `/work/${p.slug}`)),
            name: p.name,
          })),
        }}
      />
      <PageHero
        eyebrow={page.eyebrow}
        title={page.title}
        subtitle={page.subtitle}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.work, href: localePath(locale, "/work") },
        ]}
      >
        <nav aria-label={page.eyebrow} className="flex flex-wrap gap-3">
          {GROUPS.map((kind) => (
            <a key={kind} href={`#${kind}`} className={buttonClass(kind === "client" ? "primary" : "secondary")}>
              {page.groups[kind].label}
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs tabular-nums">{dict.projects.filter((p) => p.kind === kind).length}</span>
            </a>
          ))}
        </nav>
      </PageHero>
      {GROUPS.map((kind) => (
        <section key={kind} id={kind} className="scroll-mt-24 pb-20 md:pb-28">
          <div className="container-x">
            <SectionHeading align="start" title={page.groups[kind].title} subtitle={page.groups[kind].text} />
            <div className="mt-10">
              <WorkShowcase locale={locale} dict={dict} kind={kind} />
            </div>
          </div>
        </section>
      ))}
      <Testimonials dict={dict} />
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
