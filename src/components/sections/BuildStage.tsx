"use client";

import { Check, Gauge, Lock, Search, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";

type BuildText = Dictionary["home"]["build"];

/* Scroll progress (0 → 1) at which each stage begins. */
const STARTS = [0, 0.19, 0.38, 0.57, 0.76];
/* The website mockup is drawn at a fixed size, then scaled per breakpoint. */
const W = 720;
const H = 450;

/**
 * A sticky, scroll-driven 3D scene: a website assembles itself layer by layer
 * (blueprint → wireframe → content → design → launch) as the visitor scrolls.
 */
export function BuildStage({ t, rtl }: { t: BuildText; rtl: boolean }) {
  const reduce = useReducedMotion();
  // Remount when the preference resolves so every motion hook binds to one source.
  return <BuildStageInner key={reduce ? "static" : "animated"} t={t} rtl={rtl} reduce={!!reduce} />;
}

function BuildStageInner({ t, rtl, reduce }: { t: BuildText; rtl: boolean; reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.35 });
  const fixed = useMotionValue(1);
  const progress = reduce ? fixed : smooth;

  const [active, setActive] = useState(reduce ? STARTS.length - 1 : 0);
  useMotionValueEvent(progress, "change", (v) => {
    let index = 0;
    STARTS.forEach((start, i) => {
      if (v >= start - 0.015) index = i;
    });
    setActive(index);
  });

  const barScale = useTransform(progress, [0, 1], [0, 1]);
  const hintOpacity = useTransform(progress, [0, 0.06], [1, 0]);
  const glow = useTransform(progress, [0, 0.76, 0.9, 1], [0.35, 0.55, 1, 0.9]);

  return (
    <section
      ref={ref}
      aria-labelledby="build-title"
      className="relative h-[460vh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden pt-[var(--header-h)] motion-reduce:static motion-reduce:h-auto motion-reduce:py-20">
        {/* Ambient background */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-40 [mask-image:radial-gradient(70%_60%_at_60%_55%,#000,transparent)]" />
        <motion.div
          aria-hidden="true"
          style={{ opacity: glow }}
          className="absolute top-1/2 left-[60%] -z-10 h-[42rem] w-[56rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(26_143_224/0.35),rgb(72_227_250/0.08)_60%,transparent)] blur-2xl max-lg:left-1/2 max-lg:top-[65%]"
        />

        <div className="container-x grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] items-center gap-4 py-4 lg:grid-cols-12 lg:grid-rows-1 lg:gap-8 lg:py-8">
          {/* Copy + stage list */}
          <div className="relative z-10 flex flex-col items-start lg:col-span-4">
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h2
              id="build-title"
              className="mt-4 font-display text-2xl leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.6rem] rtl:leading-[1.35] rtl:tracking-normal"
            >
              {t.title}
            </h2>
            <p className="mt-4 hidden max-w-md text-base leading-relaxed text-silver-300 lg:block">{t.subtitle}</p>

            {/* Mobile: compact stage pills + active description */}
            <div className="mt-5 w-full lg:hidden">
              <ol className="flex gap-1.5">
                {t.stages.map((stage, i) => (
                  <li
                    key={stage.label}
                    className={`flex-1 rounded-full border px-1 py-1 text-center text-[10px] font-medium transition-colors duration-500 sm:text-xs ${
                      i === active
                        ? "border-brand-300/60 bg-brand-400/20 text-white"
                        : i < active
                          ? "border-brand-300/25 bg-ink-800/60 text-brand-200"
                          : "border-brand-200/10 bg-ink-900/40 text-silver-500"
                    }`}
                  >
                    {stage.label}
                  </li>
                ))}
              </ol>
              <p key={active} className="build-fade mt-3 min-h-[2.75rem] text-sm leading-relaxed text-silver-300">
                <span className="font-semibold text-white">{t.stages[active].title}. </span>
                {t.stages[active].text}
              </p>
            </div>

            {/* Desktop: vertical timeline */}
            <ol className="relative mt-8 hidden w-full flex-col gap-1 lg:flex">
              <span aria-hidden="true" className="absolute top-3 bottom-3 w-px bg-brand-200/10 start-[15px]" />
              <motion.span
                aria-hidden="true"
                style={{ scaleY: barScale }}
                className="absolute top-3 bottom-3 w-px origin-top bg-gradient-to-b from-glow to-brand-500 start-[15px]"
              />
              {t.stages.map((stage, i) => {
                const state = i === active ? "active" : i < active ? "done" : "todo";
                return (
                  <li key={stage.label} className="relative flex gap-4 ps-0">
                    <span
                      className={`relative z-10 mt-0.5 inline-flex size-[31px] shrink-0 items-center justify-center rounded-full border font-brand text-[10px] transition-all duration-500 ${
                        state === "active"
                          ? "border-glow/70 bg-ink-800 text-white shadow-[0_0_24px_-2px_rgb(72_227_250/0.7)]"
                          : state === "done"
                            ? "border-brand-300/40 bg-brand-500/25 text-brand-100"
                            : "border-brand-200/15 bg-ink-900 text-silver-500"
                      }`}
                      dir="ltr"
                    >
                      {state === "done" ? <Check className="size-3.5" aria-hidden="true" /> : String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="pb-3">
                      <p
                        className={`font-display text-base font-semibold transition-colors duration-500 ${
                          state === "todo" ? "text-silver-500" : "text-white"
                        }`}
                      >
                        {stage.title}
                      </p>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo ${
                          state === "active" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <p className="overflow-hidden text-sm leading-relaxed text-silver-300">
                          <span className="block pt-1">{stage.text}</span>
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 3D scene */}
          <div className="relative h-full min-h-[300px] min-w-0 lg:col-span-8" aria-hidden="true">
            <Scene progress={progress} t={t} />
          </div>
        </div>

        {/* Progress bar + scroll hint */}
        <div className="container-x relative pb-5 motion-reduce:hidden">
          <div className="h-px w-full overflow-hidden bg-brand-200/10">
            <motion.div
              style={{ scaleX: barScale }}
              className={`h-full bg-gradient-to-r from-brand-500 via-brand-300 to-glow ${rtl ? "origin-right" : "origin-left"}`}
            />
          </div>
          <motion.div
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute -top-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[11px] tracking-widest text-silver-400 uppercase rtl:tracking-normal"
          >
            {t.scroll}
            <span className="flex h-7 w-4 justify-center rounded-full border border-silver-400/40 pt-1">
              <span className="build-wheel block h-1.5 w-0.5 rounded-full bg-silver-300" />
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                              */
/* ------------------------------------------------------------------ */

function Scene({ progress, t }: { progress: MotionValue<number>; t: BuildText }) {
  const rotateX = useTransform(progress, [0, 0.12, 0.76, 0.9], [66, 56, 54, 0]);
  const rotateZ = useTransform(progress, [0, 0.12, 0.45, 0.76, 0.9], [-50, -38, -30, -36, 0]);
  const scale = useTransform(progress, [0, 0.12, 0.76, 0.9, 1], [0.78, 0.88, 0.88, 1, 1.03]);
  const lift = useTransform(progress, [0, 0.76, 0.9], [40, 30, 0]);
  const transform = useMotionTemplate`translateY(${lift}px) rotateX(${rotateX}deg) rotateZ(${rotateZ}deg) scale(${scale})`;

  /* Gap between the exploded layers; collapses to 0 when the site "launches". */
  const spread = useTransform(progress, [0.02, 0.14, 0.76, 0.88], [30, 78, 78, 0]);
  const shadowOpacity = useTransform(progress, [0, 0.76, 0.9], [0.55, 0.7, 0.35]);
  const tokens = useTransform(progress, [0.06, 0.16, 0.7, 0.8], [0, 1, 1, 0]);

  return (
    <div
      dir="ltr"
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 [perspective:1900px] max-sm:scale-[0.46] sm:scale-[0.66] md:scale-[0.8] lg:scale-[0.78] xl:scale-[0.95]"
      style={{ width: W, height: H }}
    >
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform }}>
        {/* Soft floor shadow */}
        <motion.div
          style={{ opacity: shadowOpacity, transform: "translateZ(-70px)" }}
          className="absolute -inset-10 rounded-[40px] bg-[radial-gradient(closest-side,rgb(0_0_0/0.9),transparent)]"
        />

        <Layer index={0} progress={progress} spread={spread}>
          <BlueprintLayer progress={progress} />
        </Layer>
        <Layer index={1} progress={progress} spread={spread}>
          <WireframeLayer progress={progress} />
        </Layer>
        <Layer index={2} progress={progress} spread={spread}>
          <ContentLayer t={t} />
        </Layer>
        <Layer index={3} progress={progress} spread={spread}>
          <DesignLayer />
        </Layer>
        <Layer index={4} progress={progress} spread={spread}>
          <LaunchLayer t={t} progress={progress} />
        </Layer>

        {/* Floating code tokens drifting in 3D space */}
        <motion.div style={{ opacity: tokens }} className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
          {TOKENS.map((token) => (
            <FloatingToken key={token.text} {...token} progress={progress} />
          ))}
        </motion.div>
      </motion.div>

      <Chips t={t} progress={progress} />
    </div>
  );
}

function Layer({
  index,
  progress,
  spread,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  spread: MotionValue<number>;
  children: ReactNode;
}) {
  const start = STARTS[index];
  const first = index === 0;
  const drop = useTransform(progress, first ? [0, 1] : [start - 0.1, start + 0.01], first ? [0, 0] : [520, 0]);
  const opacity = useTransform(progress, first ? [0, 1] : [start - 0.1, start - 0.03], first ? [1, 1] : [0, 1]);
  // A tiny fixed gap keeps the layers from z-fighting once they are collapsed.
  const z = useTransform([spread, drop], ([s, d]: number[]) => index * (s + 1.2) + d);
  const transform = useMotionTemplate`translateZ(${z}px)`;
  return (
    <motion.div style={{ transform, opacity }} className="absolute inset-0 [transform-style:preserve-3d]">
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Layers — all share the same 720×450 coordinate space               */
/* ------------------------------------------------------------------ */

const NAV = { top: 46, height: 26 };
const HERO = { left: 40, top: 112, width: 320, height: 150 };
const MEDIA = { left: 400, top: 100, width: 280, height: 176 };
const CARDS = [40, 260, 480].map((left) => ({ left, top: 306, width: 200, height: 110 }));

function box(r: { left: number; top: number; width: number; height: number }) {
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function BlueprintLayer({ progress }: { progress: MotionValue<number> }) {
  const gridOpacity = useTransform(progress, [0.76, 0.88], [1, 0]);
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl border border-brand-300/25 bg-ink-950 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
      <motion.div style={{ opacity: gridOpacity }} className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(94_192_255/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(94_192_255/0.12)_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(94_192_255/0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgb(94_192_255/0.2)_1px,transparent_1px)] bg-[size:120px_120px]" />
        {/* Measurement annotations */}
        <div className="absolute top-3 right-10 left-10 flex items-center gap-2 font-mono text-[10px] text-brand-300/80">
          <span className="h-2.5 w-px bg-brand-300/60" />
          <span className="h-px flex-1 bg-brand-300/40" />
          <span>1440px</span>
          <span className="h-px flex-1 bg-brand-300/40" />
          <span className="h-2.5 w-px bg-brand-300/60" />
        </div>
        <div className="absolute top-10 bottom-10 left-3 flex flex-col items-center gap-2 font-mono text-[10px] text-brand-300/80">
          <span className="h-px w-2.5 bg-brand-300/60" />
          <span className="w-px flex-1 bg-brand-300/40" />
          <span className="[writing-mode:vertical-rl]">auto</span>
          <span className="w-px flex-1 bg-brand-300/40" />
          <span className="h-px w-2.5 bg-brand-300/60" />
        </div>
        {[
          [20, 20],
          [700, 20],
          [20, 430],
          [700, 430],
        ].map(([x, y]) => (
          <span key={`${x}-${y}`} className="absolute size-4 -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
            <span className="absolute top-1/2 left-0 h-px w-full bg-glow/70" />
            <span className="absolute top-0 left-1/2 h-full w-px bg-glow/70" />
          </span>
        ))}
        <span className="absolute right-4 bottom-3 font-mono text-[10px] tracking-widest text-brand-300/70">01 / BLUEPRINT</span>
      </motion.div>
    </div>
  );
}

function WireframeLayer({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.76, 0.86], [1, 0]);
  const dashed = "absolute rounded-lg border border-dashed border-brand-300/70 bg-brand-400/[0.04]";
  return (
    <motion.div style={{ opacity }} className="absolute inset-0">
      <div className={dashed} style={{ left: 24, right: 24, top: NAV.top - 6, height: NAV.height + 12 }} />
      <div className={dashed} style={box(HERO)}>
        <div className="m-4 space-y-2.5">
          <div className="h-5 w-[85%] rounded border border-dashed border-brand-300/50" />
          <div className="h-5 w-[65%] rounded border border-dashed border-brand-300/50" />
          <div className="mt-4 h-3 w-[90%] rounded border border-dashed border-brand-300/40" />
          <div className="h-3 w-[70%] rounded border border-dashed border-brand-300/40" />
        </div>
      </div>
      <div className={dashed} style={box(MEDIA)}>
        <svg className="absolute inset-0 size-full text-brand-300/50" preserveAspectRatio="none" viewBox="0 0 100 100">
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {CARDS.map((card) => (
        <div key={card.left} className={dashed} style={box(card)}>
          <div className="m-3 size-8 rounded-md border border-dashed border-brand-300/50" />
        </div>
      ))}
      <span className="absolute right-4 bottom-3 font-mono text-[10px] tracking-widest text-brand-300/80">02 / WIREFRAME</span>
    </motion.div>
  );
}

function ContentLayer({ t }: { t: BuildText }) {
  return (
    <div className="absolute inset-0">
      {/* Nav */}
      <div className="absolute flex items-center gap-2" style={{ left: 40, top: NAV.top, height: NAV.height }}>
        <span className="size-5 rounded-md bg-gradient-to-br from-brand-300 to-brand-600" />
        <span className="h-2.5 w-16 rounded-full bg-white/80" />
      </div>
      <div className="absolute flex items-center gap-5" style={{ right: 40, top: NAV.top, height: NAV.height }}>
        {[34, 44, 30, 38].map((w) => (
          <span key={w} className="h-2 rounded-full bg-silver-300/60" style={{ width: w }} />
        ))}
        <span className="h-6 w-20 rounded-full border border-white/20 bg-white/10" />
      </div>

      {/* Hero copy */}
      <div className="absolute flex flex-col" style={box(HERO)}>
        <p dir="auto" className="font-display text-[34px] leading-[1.08] font-semibold text-white">
          {t.mockHeadline}
        </p>
        <span className="mt-4 h-2 w-[92%] rounded-full bg-silver-300/50" />
        <span className="mt-2 h-2 w-[74%] rounded-full bg-silver-300/50" />
        <span className="mt-5 inline-flex h-9 w-fit items-center rounded-full bg-gradient-to-r from-brand-400 to-glow px-5 text-[13px] font-semibold text-ink-950">
          {t.mockCta}
        </span>
      </div>

      {/* Media */}
      <div className="absolute overflow-hidden rounded-xl bg-ink-800" style={box(MEDIA)}>
        <svg viewBox="0 0 280 176" className="absolute inset-0 size-full">
          <defs>
            <linearGradient id="bs-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#143060" />
              <stop offset="1" stopColor="#1a8fe0" />
            </linearGradient>
          </defs>
          <rect width="280" height="176" fill="url(#bs-sky)" />
          <circle cx="210" cy="52" r="22" fill="#48e3fa" opacity="0.85" />
          <path d="M0 140 L70 78 L120 120 L170 70 L280 150 L280 176 L0 176 Z" fill="#0a1c3a" />
          <path d="M0 160 L90 112 L150 150 L220 110 L280 140 L280 176 L0 176 Z" fill="#071630" />
        </svg>
      </div>

      {/* Cards */}
      {CARDS.map((card, i) => (
        <div key={card.left} className="absolute rounded-xl border border-white/10 bg-ink-850 p-3.5" style={box(card)}>
          <span
            className={`flex size-8 items-center justify-center rounded-lg ${
              ["bg-brand-400/25 text-brand-200", "bg-glow/20 text-glow", "bg-brand-600/40 text-brand-100"][i]
            }`}
          >
            {[<Gauge key="g" className="size-4" />, <Smartphone key="s" className="size-4" />, <Search key="q" className="size-4" />][i]}
          </span>
          <span className="mt-3 block h-2.5 w-24 rounded-full bg-white/75" />
          <span className="mt-2 block h-1.5 w-36 rounded-full bg-silver-300/40" />
          <span className="mt-1.5 block h-1.5 w-28 rounded-full bg-silver-300/40" />
        </div>
      ))}
    </div>
  );
}

function DesignLayer() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Glow behind the media */}
      <div
        className="absolute rounded-xl bg-[radial-gradient(closest-side,rgb(72_227_250/0.35),transparent)]"
        style={{ left: MEDIA.left - 40, top: MEDIA.top - 30, width: MEDIA.width + 80, height: MEDIA.height + 60 }}
      />
      {/* Gradient frame around the media */}
      <div
        className="absolute rounded-xl p-px [background:linear-gradient(135deg,#48e3fa,transparent_40%,transparent_60%,#2fa9f5)_border-box] [mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)]"
        style={box(MEDIA)}
      />
      {/* Accent underline under the headline */}
      <span
        className="absolute h-1 rounded-full bg-gradient-to-r from-glow to-transparent"
        style={{ left: HERO.left, top: HERO.top + 82, width: 180 }}
      />
      {/* Card highlights */}
      {CARDS.map((card) => (
        <span
          key={card.left}
          className="absolute h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent"
          style={{ left: card.left + 20, top: card.top, width: card.width - 40 }}
        />
      ))}
      {/* Sparkles */}
      <Sparkles className="absolute size-5 text-glow" style={{ left: 372, top: 86 }} />
      <Sparkles className="absolute size-3.5 text-brand-200" style={{ left: 690, top: 290 }} />
    </div>
  );
}

function LaunchLayer({ t, progress }: { t: BuildText; progress: MotionValue<number> }) {
  const ring = useTransform(progress, [0.84, 0.95], [0, 1]);
  const cursorX = useTransform(progress, [0.86, 0.97], [260, 0]);
  const cursorY = useTransform(progress, [0.86, 0.97], [120, 0]);
  const cursorOpacity = useTransform(progress, [0.84, 0.88], [0, 1]);
  return (
    <div className="pointer-events-none absolute inset-0 rounded-2xl">
      {/* Browser chrome */}
      <div className="absolute inset-x-0 top-0 flex h-[34px] items-center gap-3 rounded-t-2xl border-b border-white/10 bg-ink-900/95 px-4">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex h-5 w-64 items-center justify-center gap-1.5 rounded-md bg-white/[0.06] font-mono text-[10px] text-silver-300">
          <Lock className="size-2.5 text-[#28c840]" />
          {t.url}
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-[#28c840]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5ee07a]">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#5ee07a] opacity-70" />
            <span className="relative inline-flex size-1.5 rounded-full bg-[#5ee07a]" />
          </span>
          {t.live}
        </span>
      </div>
      {/* Launch glow ring */}
      <motion.div
        style={{ opacity: ring }}
        className="absolute -inset-px rounded-2xl border border-brand-300/50 shadow-[0_0_0_1px_rgb(72_227_250/0.2),0_0_80px_-10px_rgb(72_227_250/0.55),0_50px_120px_-30px_rgb(26_143_224/0.6)]"
      />
      {/* Cursor heading for the CTA */}
      <motion.svg
        style={{ x: cursorX, y: cursorY, opacity: cursorOpacity, left: HERO.left + 90, top: HERO.top + 132 }}
        width="22"
        height="22"
        viewBox="0 0 24 24"
        className="absolute drop-shadow-[0_4px_8px_rgb(0_0_0/0.5)]"
      >
        <path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.5 L12 14 L19 14 Z" fill="#fff" stroke="#071630" strokeWidth="1.2" strokeLinejoin="round" />
      </motion.svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Extras                                                             */
/* ------------------------------------------------------------------ */

const TOKENS = [
  { text: "<html>", x: -60, y: 40, z: 260, speed: 1 },
  { text: "{ design }", x: 640, y: -20, z: 320, speed: -1 },
  { text: "npm run build", x: 600, y: 420, z: 200, speed: 0.8 },
  { text: "<Hero />", x: -40, y: 360, z: 380, speed: -0.7 },
  { text: "seo: true", x: 300, y: -60, z: 420, speed: 0.6 },
  { text: "flex · grid", x: 760, y: 200, z: 150, speed: -0.9 },
];

function FloatingToken({
  text,
  x,
  y,
  z,
  speed,
  progress,
}: (typeof TOKENS)[number] & { progress: MotionValue<number> }) {
  const drift = useTransform(progress, [0, 1], [0, 160 * speed]);
  const transform = useMotionTemplate`translate3d(0, ${drift}px, ${z}px) rotateZ(36deg) rotateX(-56deg)`;
  return (
    <motion.span
      style={{ left: x, top: y, transform }}
      className="absolute rounded-md border border-brand-300/30 bg-ink-900/80 px-2.5 py-1 font-mono text-xs whitespace-nowrap text-brand-200 shadow-[0_0_24px_-6px_rgb(72_227_250/0.6)]"
    >
      {text}
    </motion.span>
  );
}

const CHIP_ICONS = [Gauge, Smartphone, Search, ShieldCheck];
const CHIP_POSITIONS = [
  { left: -56, top: -52 },
  { right: -72, top: 232 },
  { left: -72, bottom: -34 },
  { right: -48, bottom: -30 },
];

function Chips({ t, progress }: { t: BuildText; progress: MotionValue<number> }) {
  return (
    <>
      {t.chips.slice(0, 4).map((chip, i) => (
        <Chip key={chip} label={chip} index={i} progress={progress} />
      ))}
    </>
  );
}

function Chip({ label, index, progress }: { label: string; index: number; progress: MotionValue<number> }) {
  const start = 0.88 + index * 0.025;
  const opacity = useTransform(progress, [start, start + 0.04], [0, 1]);
  const scale = useTransform(progress, [start, start + 0.05], [0.6, 1]);
  const y = useTransform(progress, [start, start + 0.05], [24, 0]);
  const Icon = CHIP_ICONS[index];
  return (
    <motion.div
      style={{ opacity, scale, y, ...CHIP_POSITIONS[index] }}
      className="glass absolute z-10 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium whitespace-nowrap text-white shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)]"
    >
      <span className="flex size-7 items-center justify-center rounded-lg bg-brand-400/20 text-glow">
        <Icon className="size-4" />
      </span>
      <span dir="auto">{label}</span>
      <Check className="size-4 text-[#5ee07a]" />
    </motion.div>
  );
}
