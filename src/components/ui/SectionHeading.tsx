import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium text-brand-200 ${className}`}>
      <span aria-hidden="true" className="flex items-center rtl:-scale-x-100">
        <span className="h-2.5 w-px bg-brand-300/70" />
        <span className="h-px w-4 bg-brand-300/70" />
      </span>
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  as: As = "h2",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "start";
  as?: "h1" | "h2";
  className?: string;
}) {
  const alignment = align === "center" ? "mx-auto text-center items-center" : "items-start text-start";
  return (
    <Reveal className={`flex max-w-3xl flex-col gap-5 ${alignment} ${className}`}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <As className="font-display text-3xl leading-[1.1] font-medium tracking-tight text-white sm:text-4xl md:text-5xl rtl:leading-[1.3] rtl:tracking-normal">
        {title}
      </As>
      {subtitle ? <p className="max-w-2xl text-base leading-relaxed text-silver-300 sm:text-lg">{subtitle}</p> : null}
    </Reveal>
  );
}
