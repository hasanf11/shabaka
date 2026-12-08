import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { BrowserMockup, PhoneShot } from "@/components/ui/ProjectMockup";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";

export function WorkShowcase({ locale, dict, limit }: { locale: Locale; dict: Dictionary; limit?: number }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const projects = limit ? dict.projects.slice(0, limit) : dict.projects;

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {projects.map((project, index) => {
        const flip = index % 2 === 1;
        return (
          <Reveal key={project.slug}>
            <article className="group relative grid border border-white/10 bg-ink-850/60 items-center gap-8 overflow-hidden rounded-[28px] p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
              <div className={`relative lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
                <Link href={localePath(locale, `/work/${project.slug}`)} aria-label={`${dict.common.viewCase}: ${project.name}`} className="block rounded-[14px]">
                  <BrowserMockup slug={project.slug} name={project.name} host={project.host} className="w-full" />
                </Link>
                <div className="pointer-events-none absolute -end-3 -bottom-6 w-[22%] max-w-[150px] max-sm:hidden">
                  <PhoneShot slug={project.slug} name={project.name} />
                </div>
              </div>
              <div className="relative flex flex-col items-start lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-brand-200">{project.category}</span>
                  <span className="text-silver-500" aria-hidden="true">·</span>
                  <span className="text-silver-400">{project.type}</span>
                </div>
                <h3 className="mt-4 font-display text-3xl font-medium text-white sm:text-4xl">{project.name}</h3>
                <p className="mt-4 leading-relaxed text-silver-300">{project.summary}</p>
                <ul className="mt-6 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-silver-200">
                      <span className="size-1 shrink-0 rounded-full bg-silver-400" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={localePath(locale, `/work/${project.slug}`)} className="inline-flex items-center gap-2 text-sm font-medium text-white">
                    {dict.common.viewCase}
                    <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
                  </Link>
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-brand-300 transition-colors hover:text-white">
                    {dict.common.visitSite}
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
