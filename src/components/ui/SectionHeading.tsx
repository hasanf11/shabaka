import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-brand-200/15 bg-ink-800/50 px-3.5 py-1.5 text-xs font-medium tracking-wide text-brand-200 uppercase rtl:tracking-normal rtl:normal-case ${className}`}
    >
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-glow opacity-60" />
        <span className="relative inline-flex size-1.5 rounded-full bg-glow" />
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
      <As className="font-display text-3xl leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl md:text-5xl rtl:leading-[1.3] rtl:tracking-normal">
        {title}
      </As>
      {subtitle ? <p className="max-w-2xl text-base leading-relaxed text-silver-300 sm:text-lg">{subtitle}</p> : null}
    </Reveal>
  );
}
