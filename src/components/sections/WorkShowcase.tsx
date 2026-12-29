import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import GlareHover from "@/components/reactbits/GlareHover";
import { BrowserMockup, PhoneShot } from "@/components/ui/ProjectMockup";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/content";
import type { ProjectKind } from "@/content/types";
import { localePath, type Locale } from "@/lib/i18n";

export function WorkShowcase({ locale, dict, kind }: { locale: Locale; dict: Dictionary; kind: ProjectKind }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const projects = dict.projects.filter((p) => p.kind === kind);
  const more = kind === "client" ? dict.common.viewCase : dict.common.viewConcept;

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {projects.map((project, index) => {
        const flip = index % 2 === 1;
        return (
          <Reveal key={project.slug}>
            <article className="glass group relative grid items-center gap-8 overflow-hidden rounded-[28px] p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -end-24 size-72 rounded-full bg-brand-500/15 blur-3xl transition-opacity duration-700 group-hover:opacity-100 lg:opacity-60" />
              <div className={`relative lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
                <Link href={localePath(locale, `/work/${project.slug}`)} aria-label={`${more}: ${project.name}`} className="block rounded-[14px]">
                  <GlareHover
                    width="100%"
                    height="auto"
                    background="transparent"
                    borderRadius="14px"
                    glareColor="#ffffff"
                    glareOpacity={0.25}
                    className="w-full transition-transform duration-700 ease-out-expo group-hover:-translate-y-1"
                  >
                    <BrowserMockup slug={project.slug} name={project.name} host={project.host} className="w-full" />
                  </GlareHover>
                </Link>
                <div className="pointer-events-none absolute -end-3 -bottom-6 w-[22%] max-w-[150px] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 max-sm:hidden">
                  <PhoneShot slug={project.slug} name={project.name} />
                </div>
              </div>
              <div className="relative flex flex-col items-start lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {project.badge ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-glow/40 bg-glow/10 px-3 py-1 font-medium text-glow shadow-[0_0_24px_-6px_rgb(238_243_249/0.6)]">
                      <span className="size-1.5 rounded-full bg-glow shadow-[0_0_8px_2px_rgb(238_243_249/0.7)]" aria-hidden="true" />
                      {project.badge}
                    </span>
                  ) : null}
                  {project.kind === "concept" ? null : <span className="rounded-full border border-brand-300/25 bg-brand-400/10 px-3 py-1 font-medium text-brand-200">{project.category}</span>}
                  <span className="text-silver-400">{project.type}</span>
                </div>
                <h3 className="mt-4 font-display text-3xl font-semibold text-white sm:text-4xl">{project.name}</h3>
                <p className="mt-4 leading-relaxed text-silver-300">{project.summary}</p>
                <ul className="mt-6 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-silver-200">
                      <span className="size-1.5 shrink-0 rounded-full bg-glow" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={localePath(locale, `/work/${project.slug}`)} className="inline-flex items-center gap-2 text-sm font-medium text-white">
                    {more}
                    <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                  </Link>
                  {project.url ? (
                    <a href={project.url} data-project={project.slug} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-brand-300 transition-colors hover:text-white">
                      <span dir="ltr">{project.kind === "client" ? project.host : dict.common.visitSite}</span>
                      <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                    </a>
                  ) : project.status ? (
                    <span className="text-sm text-silver-400">{project.status}</span>
                  ) : null}
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
