import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { BrowserBar } from "@/components/ui/ProjectMockup";
import { ScrollSequence } from "@/components/ui/ScrollSequence";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Project } from "@/content/types";

/**
 * A case study's 3D scroll journey, recorded frame by frame from the live site
 * and replayed with the page scroll: in a browser on computers, in a phone on phones.
 */
export function ProjectExperience({ project }: { project: Project }) {
  const exp = project.experience;
  if (!exp) return null;
  const base = `/scroll/${project.slug}-v2`;
  const desktop = { src: `${base}/desktop`, count: 120 };
  const mobile = { src: `${base}/mobile`, count: 120, step: 2 };

  return (
    <div id="experience" className="relative scroll-mt-[var(--header-h)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[20vh] h-[60vh] bg-[radial-gradient(closest-side,rgb(26_143_224/0.18),transparent)]" />
      <div className="container-x relative pt-8 md:pt-16">
        <SectionHeading eyebrow={exp.eyebrow} title={exp.title} subtitle={exp.text} />
      </div>
      <ScrollSequence
        label={exp.title}
        desktop={desktop}
        mobile={mobile}
        mobileQuery="(max-width: 767px)"
        className="h-[420vh]"
        stageClassName="flex flex-col items-center justify-center gap-5 px-4 pt-[var(--header-h)]"
        frameClassName="relative aspect-[390/844] h-[min(70svh,152vw)] overflow-hidden rounded-[2.4rem] border border-brand-200/20 bg-ink-950 p-[2.6%] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.85),0_0_0_1px_rgb(150_214_255/0.05),0_0_120px_-20px_rgb(47_169_245/0.35)] md:aspect-auto md:h-auto md:w-[min(92vw,calc((100svh-15rem)*1.6),1180px)] md:rounded-[14px] md:border-brand-200/15 md:p-0"
        frameHeader={
          <div className="max-md:hidden">
            <BrowserBar host={project.host} />
          </div>
        }
        viewportClassName="relative h-full w-full overflow-hidden rounded-[2rem] bg-[#061510] md:aspect-[16/10] md:h-auto md:rounded-none"
        poster={
          <>
            <Image src={`${desktop.src}/0001.webp`} alt={`${project.name} website, 3D scroll journey`} fill sizes="(min-width: 1280px) 1180px, 92vw" className="object-cover max-md:hidden" />
            <Image src={`${mobile.src}/0001.webp`} alt="" fill sizes="70vw" className="object-cover md:hidden" />
          </>
        }
      >
        <div className="flex w-full max-w-[340px] items-center gap-4 text-xs text-silver-400 md:max-w-none md:w-[min(92vw,calc((100svh-15rem)*1.6),1180px)]">
          <span className="inline-flex shrink-0 items-center gap-2 text-silver-200">
            <ArrowDown className="size-3.5 animate-bounce text-glow" aria-hidden="true" />
            {exp.hint}
          </span>
          <span aria-hidden="true" className="h-px flex-1 overflow-hidden bg-brand-200/10">
            <span data-seq-bar className="block h-full origin-left scale-x-0 bg-gradient-to-r from-brand-400 to-glow rtl:origin-right" />
          </span>
          <span className="shrink-0 max-sm:hidden">{exp.caption}</span>
        </div>
      </ScrollSequence>
    </div>
  );
}
