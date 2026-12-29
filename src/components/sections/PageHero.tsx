import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Eyebrow } from "@/components/ui/SectionHeading";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  crumbs,
  children,
  breadcrumbLabel,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  crumbs: Crumb[];
  children?: ReactNode;
  breadcrumbLabel?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden pt-[var(--header-h)]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-60 mask-fade-b" />
      <div aria-hidden="true" className="absolute -top-40 left-1/2 -z-10 h-[30rem] w-[56rem] max-w-[150vw] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[110px]" />
      <div aria-hidden="true" className="absolute top-[var(--header-h)] right-0 left-0 -z-10 h-px bg-[linear-gradient(90deg,transparent,rgb(194_205_219/0.25),transparent)]" />
      <div className="container-x pt-10 pb-14 sm:pt-14 md:pb-20">
        <div className="hero-in">
          <Breadcrumbs items={crumbs} label={breadcrumbLabel} />
        </div>
        <div className="mt-10 flex max-w-4xl flex-col items-start gap-6">
          {eyebrow ? (
            <div className="hero-in [--d:60ms]">
              <Eyebrow>{eyebrow}</Eyebrow>
            </div>
          ) : null}
          <h1 className="hero-in [--d:120ms] font-display text-4xl leading-[1.06] font-semibold tracking-tight text-white sm:text-5xl md:text-6xl rtl:leading-[1.3] rtl:tracking-normal">
            {title}
          </h1>
          {subtitle ? <p className="hero-in [--d:200ms] max-w-2xl text-base leading-relaxed text-silver-300 sm:text-lg">{subtitle}</p> : null}
          {children ? <div className="hero-in [--d:280ms] w-full">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
