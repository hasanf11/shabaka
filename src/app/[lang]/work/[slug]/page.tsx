import { Suspense } from "react";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import type { Metadata } from "next";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { ProjectExperience } from "@/components/sections/ProjectExperience";
import { FeatureGrid } from "@/components/sections/WhyUs";
import { buttonClass, ExternalButton } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { PhoneShot, ScrollingBrowser } from "@/components/ui/ProjectMockup";
import { Reveal } from "@/components/ui/Reveal";
import { getDictionary, projectSlugs } from "@/content";
import { isLocale, locales, localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((lang) => projectSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const project = getDictionary(lang).projects.find((p) => p.slug === slug);
  if (!project) return {};
  return pageMetadata({ locale: lang, path: `/work/${slug}`, title: `${project.name}: ${project.type}`, description: project.metaDescription, type: "article" });
}

export default function ProjectPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: Pick<PageProps<"/[lang]/work/[slug]">, "params">) {
  const { locale, dict } = await resolveLocale(params);
  const { slug } = await params;
  const index = dict.projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = dict.projects[index];
  const next = dict.projects[(index + 1) % dict.projects.length];
  const isConcept = project.kind === "concept";
  const labels = dict.projectPage;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  const facts = [
    { label: labels.type, value: project.type },
    { label: labels.category, value: project.category },
    { label: labels.website, value: project.url ? project.host : (project.status ?? project.host), href: project.url },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.name,
          headline: `${project.name}: ${project.type}`,
          description: project.metaDescription,
          url: absoluteUrl(localePath(locale, `/work/${project.slug}`)),
          ...(project.url ? { sameAs: project.url } : {}),
          inLanguage: locale,
          creator: { "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name },
          keywords: project.stack.join(", "),
        }}
      />
      <PageHero
        eyebrow={dict.workPage.groups[project.kind].label}
        title={project.name}
        subtitle={project.summary}
        crumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.work, href: localePath(locale, "/work") },
          { label: project.name, href: localePath(locale, `/work/${project.slug}`) },
        ]}
      >
        {isConcept ? <p className="mb-6 max-w-xl rounded-2xl border border-brand-200/15 bg-ink-800/50 px-4 py-3 text-sm text-silver-200">{labels.conceptNote}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          {project.status ? <span className="rounded-full border border-glow/40 bg-glow/10 px-4 py-2 text-sm font-medium text-glow">{project.status}</span> : null}
          {project.url ? (
            <ExternalButton href={project.url} data-project={project.slug} size="lg">
              {dict.common.visitSite}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ExternalButton>
          ) : null}
          {project.experience ? (
            <a href="#experience" className={buttonClass("secondary", "lg")}>
              {project.experience.eyebrow}
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </PageHero>

      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <Reveal>
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-x-[10%] top-[10%] bottom-0 rounded-full bg-brand-500/20 blur-[100px]" />
              <ScrollingBrowser slug={project.slug} name={project.name} host={project.host} className="relative w-full" />
              <div className="absolute -end-4 -bottom-10 w-[20%] max-w-[220px] max-sm:hidden lg:-end-10">
                <PhoneShot slug={project.slug} name={project.name} />
              </div>
            </div>
            <div className="mx-auto mt-8 w-[62%] max-w-[300px] sm:hidden">
              <PhoneShot slug={project.slug} name={project.name} />
            </div>
            <p className="mt-4 text-center text-xs text-silver-400">{project.url ? dict.common.previewNote : dict.common.previewNoteOffline}</p>
          </Reveal>

          <dl className="mt-12 grid overflow-hidden rounded-3xl border border-brand-200/10 sm:grid-cols-3">
            {facts.map((fact, i) => (
              <div key={fact.label} className={`p-6 ${i > 0 ? "border-t border-brand-200/10 sm:border-t-0 sm:border-s" : ""}`}>
                <dt className="text-xs tracking-wide text-silver-400 uppercase rtl:normal-case">{fact.label}</dt>
                <dd className="mt-2 font-medium text-white">
                  {fact.href ? (
                    <a href={fact.href} data-project={project.slug} target="_blank" rel="noopener noreferrer" dir="ltr" className="inline-flex items-center gap-1 text-brand-300 hover:text-white">
                      {fact.value}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ProjectExperience project={project} />

      <section className="section pt-0!">
        <div className="container-x grid gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-3xl p-7 sm:p-10">
            <span className="font-brand text-sm text-brand-300" dir="ltr">01</span>
            <h2 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">{isConcept ? labels.conceptChallenge : labels.challenge}</h2>
            <p className="mt-4 leading-relaxed text-silver-300">{project.challenge}</p>
          </Reveal>
          <Reveal delay={0.08} className="glass rounded-3xl p-7 sm:p-10">
            <span className="font-brand text-sm text-brand-300" dir="ltr">02</span>
            <h2 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">{isConcept ? labels.conceptSolution : labels.solution}</h2>
            <p className="mt-4 leading-relaxed text-silver-300">{project.solution}</p>
          </Reveal>
        </div>
      </section>

      <section className="section pt-0!">
        <div className="container-x">
          <h2 className="font-display text-3xl font-semibold text-white">{isConcept ? labels.conceptFeatures : labels.features}</h2>
          <div className="mt-8">
            <FeatureGrid items={project.features} />
          </div>
          <h2 className="mt-16 font-display text-2xl font-semibold text-white">{labels.stack}</h2>
          <ul className="mt-6 flex flex-wrap gap-2" dir="ltr">
            {project.stack.map((tech) => (
              <li key={tech} className="rounded-full border border-brand-200/15 bg-ink-850/60 px-4 py-2 text-sm text-silver-100">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-8">
        <div className="container-x">
          <Link
            href={localePath(locale, `/work/${next.slug}`)}
            className="group flex flex-col gap-2 rounded-3xl border border-brand-200/10 bg-ink-850/50 p-7 transition-colors hover:border-brand-300/30 sm:flex-row sm:items-center sm:justify-between sm:p-10"
          >
            <span>
              <span className="text-sm text-silver-400">{labels.next}</span>
              <span className="mt-1 block font-display text-3xl font-semibold text-white">{next.name}</span>
              <span className="mt-1 block text-sm text-silver-300">{next.type}</span>
            </span>
            <span className="inline-flex size-14 items-center justify-center self-end rounded-full border border-brand-200/20 text-white transition-colors group-hover:bg-silver-50 group-hover:text-ink-950 sm:self-auto">
              <Arrow className="size-5" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
