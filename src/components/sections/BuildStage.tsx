"use client";

import { Check, Gauge, Lock, Search, Smartphone, Sparkles, Star } from "lucide-react";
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
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";

type BuildText = Dictionary["home"]["build"];
type MV = MotionValue<number>;

/* Scroll progress (0 → 1) at which each stage begins. */
const STARTS = [0, 0.19, 0.38, 0.57, 0.76];
/* Progress at which the layers have fully collapsed into the finished site. */
const LAUNCH = 0.88;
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

  /* Pointer position (-1 → 1) drives a subtle tilt, stronger once the site is live. */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const barScale = useTransform(progress, [0, 1], [0, 1]);
  const hintOpacity = useTransform(progress, [0, 0.06], [1, 0]);
  const glow = useTransform(progress, [0, 0.76, 0.9, 1], [0.35, 0.55, 1, 0.9]);
  const percent = useTransform(progress, (v) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`);

  return (
    <section ref={ref} aria-labelledby="build-title" className="relative h-[540vh] motion-reduce:h-auto">
      <div
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden pt-[var(--header-h)] motion-reduce:static motion-reduce:h-auto motion-reduce:py-20"
      >
        {/* Ambient background */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-40 [mask-image:radial-gradient(70%_60%_at_60%_55%,#000,transparent)]" />
        <motion.div
          aria-hidden="true"
          style={{ opacity: glow }}
          className="absolute top-1/2 left-[62%] -z-10 h-[44rem] w-[60rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(26_143_224/0.38),rgb(72_227_250/0.08)_60%,transparent)] blur-2xl max-lg:top-[65%] max-lg:left-1/2"
        />
        <Stars />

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
              <span aria-hidden="true" className="absolute start-[15px] top-3 bottom-3 w-px bg-brand-200/10" />
              <motion.span
                aria-hidden="true"
                style={{ scaleY: barScale }}
                className="absolute start-[15px] top-3 bottom-3 w-px origin-top bg-gradient-to-b from-glow to-brand-500"
              />
              {t.stages.map((stage, i) => {
                const state = i === active ? "active" : i < active ? "done" : "todo";
                return (
                  <li key={stage.label} className="relative flex gap-4">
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
                      <p className={`font-display text-base font-semibold transition-colors duration-500 ${state === "todo" ? "text-silver-500" : "text-white"}`}>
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
            <Scene progress={progress} t={t} rtl={rtl} pointerX={pointerX} pointerY={pointerY} />
          </div>
        </div>

        {/* Progress bar + scroll hint */}
        <div className="container-x relative pb-5 motion-reduce:hidden">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 overflow-hidden bg-brand-200/10">
              <motion.div
                style={{ scaleX: barScale }}
                className={`h-full bg-gradient-to-r from-brand-500 via-brand-300 to-glow ${rtl ? "origin-right" : "origin-left"}`}
              />
            </div>
            <motion.span dir="ltr" className="w-10 text-end font-mono text-[11px] text-brand-200 tabular-nums">
              {percent}
            </motion.span>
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

function Scene({ progress, t, rtl, pointerX, pointerY }: { progress: MV; t: BuildText; rtl: boolean; pointerX: MV; pointerY: MV }) {
  const rotateX = useTransform(progress, [0, 0.12, 0.76, 0.9], [66, 56, 54, 0]);
  const rotateZ = useTransform(progress, [0, 0.12, 0.45, 0.76, 0.9], [-50, -38, -30, -36, 0]);
  const scale = useTransform(progress, [0, 0.12, 0.76, 0.9, 1], [0.78, 0.88, 0.88, 0.96, 1]);
  const lift = useTransform(progress, [0, 0.76, 0.9], [40, 30, 0]);
  const transform = useMotionTemplate`translateY(${lift}px) rotateX(${rotateX}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
  /* Inverse rotation so floating panels always face the camera. */
  const billboard = useMotionTemplate`rotateZ(calc(${rotateZ}deg * -1)) rotateX(calc(${rotateX}deg * -1))`;

  /* Mouse tilt: gentle while building, full once live. */
  const tiltAmount = useTransform(progress, [0, 0.86, 0.95], [0.35, 0.35, 1]);
  const springX = useSpring(pointerX, { stiffness: 80, damping: 18 });
  const springY = useSpring(pointerY, { stiffness: 80, damping: 18 });
  const tiltY = useTransform([springX, tiltAmount], ([x, a]: number[]) => x * 9 * a);
  const tiltX = useTransform([springY, tiltAmount], ([y, a]: number[]) => y * -7 * a);
  const tilt = useMotionTemplate`rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

  /* Gap between the exploded layers; collapses to 0 when the site launches. */
  const spread = useTransform(progress, [0.02, 0.14, 0.76, LAUNCH], [30, 80, 80, 0]);
  const shadowOpacity = useTransform(progress, [0, 0.76, 0.9], [0.55, 0.7, 0.35]);
  const tokens = useTransform(progress, [0.06, 0.16, 0.7, 0.8], [0, 1, 1, 0]);

  return (
    <div
      dir="ltr"
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 [perspective:1900px] max-sm:scale-[0.44] sm:scale-[0.64] md:scale-[0.78] lg:scale-[0.74] xl:scale-[0.9]"
      style={{ width: W, height: H }}
    >
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: tilt }}>
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform }}>
          {/* Soft floor shadow */}
          <motion.div
            style={{ opacity: shadowOpacity, transform: "translateZ(-70px)" }}
            className="absolute -inset-12 rounded-[40px] bg-[radial-gradient(closest-side,rgb(0_0_0/0.9),transparent)]"
          />

          <Layer index={0} progress={progress} spread={spread}>
            <BlueprintLayer progress={progress} />
          </Layer>
          <Layer index={1} progress={progress} spread={spread} label="02 / Wireframe">
            <WireframeLayer progress={progress} />
          </Layer>
          <Layer index={2} progress={progress} spread={spread} label="03 / Content">
            <ContentLayer t={t} />
          </Layer>
          <Layer index={3} progress={progress} spread={spread} label="04 / Design">
            <DesignLayer />
          </Layer>
          <Layer index={4} progress={progress} spread={spread}>
            <LaunchLayer t={t} rtl={rtl} progress={progress} />
          </Layer>

          <Phone t={t} progress={progress} />

          {/* Floating code editor + tokens, always facing the camera */}
          <CodeEditor progress={progress} billboard={billboard} />
          <motion.div style={{ opacity: tokens }} className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
            {TOKENS.map((token) => (
              <FloatingToken key={token.text} {...token} progress={progress} billboard={billboard} />
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      <Shockwave progress={progress} />
      <ScorePanel t={t} progress={progress} />
    </div>
  );
}

function Layer({
  index,
  progress,
  spread,
  label,
  children,
}: {
  index: number;
  progress: MV;
  spread: MV;
  label?: string;
  children: ReactNode;
}) {
  const start = STARTS[index];
  const first = index === 0;
  const drop = useTransform(progress, first ? [0, 1] : [start - 0.1, start + 0.01], first ? [0, 0] : [520, 0]);
  const opacity = useTransform(progress, first ? [0, 1] : [start - 0.1, start - 0.03], first ? [1, 1] : [0, 1]);
  // A tiny fixed gap keeps the layers from z-fighting once they are collapsed.
  const z = useTransform([spread, drop], ([s, d]: number[]) => index * (s + 1.2) + d);
  const transform = useMotionTemplate`translateZ(${z}px)`;
  /* Glass sheet that makes each exploded layer read as a physical plate. */
  const plate = useTransform(spread, [0, 80], [0, 1]);
  return (
    <motion.div style={{ transform, opacity }} className="absolute inset-0 [transform-style:preserve-3d]">
      {label ? (
        <motion.div
          style={{ opacity: plate }}
          className="absolute inset-0 rounded-2xl border border-brand-200/20 bg-[linear-gradient(135deg,rgb(94_192_255/0.08),rgb(94_192_255/0.015)_45%,rgb(72_227_250/0.06))] shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_0_40px_-12px_rgb(72_227_250/0.35)]"
        >
          <span className="absolute -top-px right-8 left-8 h-px bg-gradient-to-r from-transparent via-glow/70 to-transparent" />
          <span className="absolute top-3 right-4 rounded-full border border-brand-200/20 bg-ink-900/80 px-2 py-0.5 font-mono text-[9px] tracking-widest text-brand-200 uppercase">
            {label}
          </span>
        </motion.div>
      ) : null}
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Layers — all share the same 720×450 coordinate space               */
/* ------------------------------------------------------------------ */

const NAV = { top: 46, height: 26 };
const HERO = { left: 40, top: 100, width: 330, height: 180 };
const MEDIA = { left: 400, top: 100, width: 280, height: 180 };
const CARDS = [40, 260, 480].map((left) => ({ left, top: 306, width: 200, height: 110 }));

function box(r: { left: number; top: number; width: number; height: number }) {
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function BlueprintLayer({ progress }: { progress: MV }) {
  const gridOpacity = useTransform(progress, [0.76, LAUNCH], [1, 0]);
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl border border-brand-300/25 bg-ink-950 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_20%,rgb(26_143_224/0.12),transparent)]" />
      <motion.div style={{ opacity: gridOpacity }} className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(94_192_255/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(94_192_255/0.12)_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(94_192_255/0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgb(94_192_255/0.2)_1px,transparent_1px)] bg-[size:120px_120px]" />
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
        {/* Column guides */}
        {[40, 260, 480, 680].map((x) => (
          <span key={x} className="absolute top-8 bottom-8 w-px bg-[repeating-linear-gradient(to_bottom,rgb(72_227_250/0.35)_0_4px,transparent_4px_8px)]" style={{ left: x }} />
        ))}
        <span className="absolute right-4 bottom-3 font-mono text-[10px] tracking-widest text-brand-300/70">01 / BLUEPRINT</span>
      </motion.div>
    </div>
  );
}

function WireframeLayer({ progress }: { progress: MV }) {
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
          <div className="mt-3 flex gap-2">
            <div className="h-7 w-24 rounded-full border border-dashed border-brand-300/50" />
            <div className="h-7 w-24 rounded-full border border-dashed border-brand-300/50" />
          </div>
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
    </motion.div>
  );
}

const CARD_ICONS = [Gauge, Smartphone, Search];

function ContentLayer({ t }: { t: BuildText }) {
  return (
    <div className="absolute inset-0">
      {/* Nav */}
      <div className="absolute flex items-center gap-2" style={{ left: 40, top: NAV.top, height: NAV.height }}>
        <span className="flex size-6 items-center justify-center rounded-lg bg-gradient-to-br from-brand-300 to-brand-600 text-[11px] font-bold text-white">N</span>
        <span dir="auto" className="font-display text-[14px] font-semibold text-white">
          {t.mockBrand}
        </span>
      </div>
      <div className="absolute flex items-center gap-5" style={{ right: 40, top: NAV.top, height: NAV.height }}>
        {t.mockNav.slice(0, 3).map((link, i) => (
          <span key={link} dir="auto" className={`text-[11px] ${i === 0 ? "text-white" : "text-silver-300"}`}>
            {link}
          </span>
        ))}
        <span dir="auto" className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white">
          {t.mockNav[3]}
        </span>
      </div>

      {/* Hero copy */}
      <div dir="auto" className="absolute flex flex-col items-start" style={box(HERO)}>
        <p className="font-display text-[34px] leading-[1.08] font-semibold tracking-tight text-white">{t.mockHeadline}</p>
        <p className="mt-3 max-w-[290px] text-[12px] leading-relaxed text-silver-300">{t.mockSub}</p>
        <div className="mt-4 flex gap-2">
          <span className="inline-flex h-8 items-center rounded-full bg-gradient-to-r from-brand-400 to-glow px-4 text-[12px] font-semibold text-ink-950">
            {t.mockCta}
          </span>
          <span className="inline-flex h-8 items-center rounded-full border border-white/15 px-4 text-[12px] font-medium text-white">
            {t.mockSecondary}
          </span>
        </div>
        <div className="mt-3.5 flex items-center gap-2.5">
          <span className="flex -space-x-1.5">
            {["#5ec0ff", "#48e3fa", "#1a8fe0"].map((c) => (
              <span key={c} className="size-4 rounded-full border border-ink-950" style={{ background: c }} />
            ))}
          </span>
          <span className="flex text-[#fbbf24]">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} className="size-2.5 fill-current" />
            ))}
          </span>
          <span className="text-[10px] text-silver-400">{t.mockRating}</span>
        </div>
      </div>

      {/* Media: analytics card */}
      <div className="absolute overflow-hidden rounded-xl border border-white/10 bg-ink-850" style={box(MEDIA)}>
        <div className="flex items-start justify-between px-4 pt-3.5">
          <div dir="auto">
            <p className="text-[10px] text-silver-400">{t.mockChart}</p>
            <p className="font-display text-[22px] font-semibold text-white" dir="ltr">
              $48,920
            </p>
          </div>
          <span className="rounded-full bg-[#28c840]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5ee07a]" dir="ltr">
            +128%
          </span>
        </div>
        <svg viewBox="0 0 280 120" className="absolute bottom-0 left-0 h-[120px] w-full">
          <defs>
            <linearGradient id="bs-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#48e3fa" stopOpacity="0.45" />
              <stop offset="1" stopColor="#48e3fa" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="0" x2="280" y1={20 + i * 28} y2={20 + i * 28} stroke="rgb(150 214 255 / 0.08)" />
          ))}
          {[22, 38, 30, 52, 46, 66, 74].map((h, i) => (
            <rect key={i} x={18 + i * 37} y={110 - h} width="14" height={h} rx="3" fill="rgb(47 169 245 / 0.25)" />
          ))}
          <path d="M0 96 C30 90 45 70 75 74 S120 60 150 48 S200 40 220 26 S260 14 280 8 L280 120 L0 120 Z" fill="url(#bs-area)" />
          <path d="M0 96 C30 90 45 70 75 74 S120 60 150 48 S200 40 220 26 S260 14 280 8" fill="none" stroke="#48e3fa" strokeWidth="2.5" />
          <circle cx="220" cy="26" r="4.5" fill="#071630" stroke="#48e3fa" strokeWidth="2.5" />
        </svg>
      </div>

      {/* Cards */}
      {CARDS.map((card, i) => {
        const Icon = CARD_ICONS[i];
        return (
          <div key={card.left} dir="auto" className="absolute rounded-xl border border-white/10 bg-ink-850 p-3.5" style={box(card)}>
            <span
              className={`flex size-8 items-center justify-center rounded-lg ${
                ["bg-brand-400/25 text-brand-200", "bg-glow/20 text-glow", "bg-brand-600/40 text-brand-100"][i]
              }`}
            >
              <Icon className="size-4" />
            </span>
            <p className="mt-2.5 text-[13px] font-semibold text-white">{t.mockCards[i]}</p>
            <span className="mt-2 block h-1.5 w-36 rounded-full bg-silver-300/30" />
            <span className="mt-1.5 block h-1.5 w-28 rounded-full bg-silver-300/30" />
          </div>
        );
      })}
    </div>
  );
}

function DesignLayer() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <div
        className="absolute rounded-xl bg-[radial-gradient(closest-side,rgb(72_227_250/0.32),transparent)]"
        style={{ left: MEDIA.left - 40, top: MEDIA.top - 30, width: MEDIA.width + 80, height: MEDIA.height + 60 }}
      />
      <div
        className="absolute rounded-xl p-px [background:linear-gradient(135deg,#48e3fa,transparent_40%,transparent_60%,#2fa9f5)_border-box] [mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)]"
        style={box(MEDIA)}
      />
      {CARDS.map((card) => (
        <span
          key={card.left}
          className="absolute h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent"
          style={{ left: card.left + 20, top: card.top, width: card.width - 40 }}
        />
      ))}
      <Sparkles className="absolute size-5 text-glow" style={{ left: 374, top: 84 }} />
      <Sparkles className="absolute size-3.5 text-brand-200" style={{ left: 690, top: 290 }} />
    </div>
  );
}

function LaunchLayer({ t, rtl, progress }: { t: BuildText; rtl: boolean; progress: MV }) {
  const ring = useTransform(progress, [0.84, 0.95], [0, 1]);
  const sweep = useTransform(progress, [0.86, 0.97], ["-60%", "160%"]);
  const cursorX = useTransform(progress, [0.86, 0.97], [260, 0]);
  const cursorY = useTransform(progress, [0.86, 0.97], [120, 0]);
  const cursorOpacity = useTransform(progress, [0.84, 0.88], [0, 1]);
  const loading = useTransform(progress, [0.76, LAUNCH], [0, 1]);
  return (
    <div className="pointer-events-none absolute inset-0 rounded-2xl">
      {/* Browser chrome */}
      <div className="absolute inset-x-0 top-0 flex h-[34px] items-center gap-3 overflow-hidden rounded-t-2xl border-b border-white/10 bg-ink-900/95 px-4">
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
        {/* Page-load bar */}
        <motion.span style={{ scaleX: loading }} className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-brand-400 to-glow" />
      </div>
      {/* Light sweep across the glass */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <motion.div
          style={{ left: sweep }}
          className="absolute -top-1/4 h-[150%] w-40 -translate-x-1/2 rotate-[20deg] bg-gradient-to-r from-transparent via-white/[0.14] to-transparent"
        />
      </div>
      {/* Launch glow ring */}
      <motion.div
        style={{ opacity: ring }}
        className="absolute -inset-px rounded-2xl border border-brand-300/50 shadow-[0_0_0_1px_rgb(72_227_250/0.2),0_0_80px_-10px_rgb(72_227_250/0.55),0_50px_120px_-30px_rgb(26_143_224/0.6)]"
      />
      {/* Cursor heading for the CTA */}
      <motion.svg
        style={{ x: cursorX, y: cursorY, opacity: cursorOpacity, left: rtl ? HERO.left + HERO.width - 40 : HERO.left + 70, top: HERO.top + (rtl ? 88 : 142) }}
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
/* Phone: the responsive version slides in at launch                  */
/* ------------------------------------------------------------------ */

function Phone({ t, progress }: { t: BuildText; progress: MV }) {
  const opacity = useTransform(progress, [0.86, 0.9], [0, 1]);
  const x = useTransform(progress, [0.86, 0.95], [220, 0]);
  const z = useTransform(progress, [0.86, 0.95], [260, 90]);
  const transform = useMotionTemplate`translate3d(${x}px, 0, ${z}px)`;
  return (
    <motion.div
      style={{ opacity, transform, left: 598, top: 150 }}
      className="absolute h-[330px] w-[164px] rounded-[30px] border-[5px] border-[#1b2a44] bg-ink-950 p-2 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.9),0_0_0_1px_rgb(150_214_255/0.18),0_0_60px_-15px_rgb(72_227_250/0.5)]"
    >
      <span className="absolute top-1.5 left-1/2 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black" />
      <div dir="auto" className="flex h-full flex-col overflow-hidden rounded-[22px] bg-[radial-gradient(120%_60%_at_80%_0%,rgb(26_143_224/0.35),transparent)] px-3 pt-7">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1">
            <span className="size-3.5 rounded bg-gradient-to-br from-brand-300 to-brand-600" />
            <span className="text-[9px] font-semibold text-white">{t.mockBrand}</span>
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="h-px w-3 bg-white" />
            <span className="h-px w-3 bg-white" />
            <span className="h-px w-2 bg-white" />
          </span>
        </div>
        <p className="mt-4 font-display text-[17px] leading-[1.1] font-semibold text-white">{t.mockHeadline}</p>
        <p className="mt-1.5 text-[8px] leading-snug text-silver-300">{t.mockSub}</p>
        <span className="mt-2.5 inline-flex h-6 w-fit items-center rounded-full bg-gradient-to-r from-brand-400 to-glow px-3 text-[9px] font-semibold text-ink-950">
          {t.mockCta}
        </span>
        <div className="relative mt-3 h-[70px] overflow-hidden rounded-lg border border-white/10 bg-ink-850">
          <svg viewBox="0 0 140 70" className="absolute inset-0 size-full" preserveAspectRatio="none">
            <path d="M0 58 C20 54 30 42 50 44 S80 30 100 24 S125 12 140 8 L140 70 L0 70 Z" fill="rgb(72 227 250 / 0.25)" />
            <path d="M0 58 C20 54 30 42 50 44 S80 30 100 24 S125 12 140 8" fill="none" stroke="#48e3fa" strokeWidth="1.6" />
          </svg>
        </div>
        {t.mockCards.slice(0, 2).map((card, i) => (
          <div key={card} className="mt-2 flex items-center gap-2 rounded-lg border border-white/10 bg-ink-850 p-1.5">
            <span className={`size-4 rounded ${i === 0 ? "bg-brand-400/40" : "bg-glow/30"}`} />
            <span className="text-[8px] font-medium text-white">{card}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Code editor that types itself as you scroll                        */
/* ------------------------------------------------------------------ */

const C = { k: "#c792ea", f: "#82aaff", s: "#c3e88d", t: "#f07178", a: "#ffcb6b", p: "#89ddff", x: "#c8d2df", c: "#5f7190" };
type Seg = [string, string];
const CODE: Seg[][] = [
  [[C.c, "// app/page.tsx"]],
  [[C.k, "export default function "], [C.f, "Home"], [C.x, "() {"]],
  [[C.x, "  "], [C.k, "return "], [C.x, "("]],
  [[C.x, "    "], [C.p, "<"], [C.t, "main "], [C.a, "className"], [C.p, "="], [C.s, '"hero"'], [C.p, ">"]],
  [[C.x, "      "], [C.p, "<"], [C.t, "Nav "], [C.a, "links"], [C.p, "={"], [C.x, "pages"], [C.p, "} />"]],
  [[C.x, "      "], [C.p, "<"], [C.t, "h1"], [C.p, ">"], [C.x, "Your business, online."], [C.p, "</"], [C.t, "h1"], [C.p, ">"]],
  [[C.x, "      "], [C.p, "<"], [C.t, "Button "], [C.a, "href"], [C.p, "="], [C.s, '"/contact"'], [C.p, " />"]],
  [[C.x, "      "], [C.p, "<"], [C.t, "Analytics "], [C.a, "growth"], [C.p, "={"], [C.f, "128"], [C.p, "} />"]],
  [[C.x, "      "], [C.p, "<"], [C.t, "Features "], [C.a, "items"], [C.p, "={"], [C.x, "services"], [C.p, "} />"]],
  [[C.x, "    "], [C.p, "</"], [C.t, "main"], [C.p, ">"]],
  [[C.x, "  );"]],
  [[C.x, "}"]],
];
const CODE_LENGTH = CODE.reduce((sum, line) => sum + line.reduce((n, [, text]) => n + text.length, 0) + 1, 0);

/** Splits the code into what has been "typed" so far and where the caret sits. */
function typeCode(count: number) {
  let remaining = count;
  let caretLine = 0;
  const lines = CODE.map((line, li) => {
    const parts: ReactNode[] = [];
    line.forEach(([color, text], si) => {
      if (remaining <= 0) return;
      const shown = text.slice(0, remaining);
      remaining -= shown.length;
      parts.push(
        <span key={si} style={{ color }}>
          {shown}
        </span>,
      );
    });
    if (remaining > 0) {
      remaining -= 1; // newline
      caretLine = Math.min(li + 1, CODE.length - 1);
    } else if (parts.length) {
      caretLine = li;
    }
    return parts;
  });
  return { lines, caretLine };
}

function CodeEditor({ progress, billboard }: { progress: MV; billboard: MotionValue<string> }) {
  const opacity = useTransform(progress, [0.12, 0.2, 0.72, 0.8], [0, 1, 1, 0]);
  const typedMV = useTransform(progress, [0.16, 0.7], [0, CODE_LENGTH]);
  const [typed, setTyped] = useState(0);
  useMotionValueEvent(typedMV, "change", (v) => setTyped(Math.round(v)));
  const transform = useMotionTemplate`translate3d(0, 0, 240px) ${billboard}`;

  const { lines: rendered, caretLine } = typeCode(typed);

  return (
    <motion.div
      style={{ opacity, transform, left: 430, top: -150 }}
      className="absolute w-[330px] overflow-hidden rounded-xl border border-brand-200/20 bg-[#050f22]/95 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9),0_0_50px_-15px_rgb(72_227_250/0.45)]"
    >
      <div className="flex items-center gap-2 border-b border-white/5 bg-white/[0.03] px-3 py-2">
        <span className="flex gap-1">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[9px] text-silver-300">page.tsx</span>
        <span className="ms-auto font-mono text-[9px] text-silver-500">TypeScript · React</span>
      </div>
      <pre className="px-3 py-2.5 font-mono text-[10px] leading-[16px]">
        {rendered.map((parts, li) => (
          <div key={li} className="flex min-h-[16px] whitespace-pre">
            <span className="w-5 shrink-0 text-end text-silver-500/50 select-none">{li + 1}</span>
            <span className="ps-3">
              {parts}
              {li === caretLine ? <span className="build-caret ms-px inline-block h-3 w-[5px] translate-y-0.5 bg-glow" /> : null}
            </span>
          </div>
        ))}
      </pre>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Launch effects                                                     */
/* ------------------------------------------------------------------ */

function Shockwave({ progress }: { progress: MV }) {
  const scale = useTransform(progress, [LAUNCH, 0.97], [0.9, 1.45]);
  const opacity = useTransform(progress, [LAUNCH - 0.01, LAUNCH + 0.01, 0.97], [0, 0.9, 0]);
  return (
    <motion.div
      style={{ scale, opacity }}
      className="pointer-events-none absolute inset-0 rounded-[28px] border-2 border-glow/70 shadow-[0_0_60px_rgb(72_227_250/0.6),inset_0_0_60px_rgb(72_227_250/0.35)]"
    />
  );
}

const SCORES = [98, 100, 100, 100];

function ScorePanel({ t, progress }: { t: BuildText; progress: MV }) {
  const opacity = useTransform(progress, [0.9, 0.94], [0, 1]);
  const y = useTransform(progress, [0.9, 0.95], [30, 0]);
  return (
    <motion.div
      style={{ opacity, y, left: -84, bottom: -92 }}
      className="glass absolute z-10 rounded-2xl px-4 pt-3 pb-3.5 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)]"
    >
      <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-silver-300 uppercase">
        <span className="size-1.5 rounded-full bg-[#0cce6b]" />
        {t.scoreTitle}
      </p>
      <div className="flex gap-4">
        {t.scores.slice(0, 4).map((label, i) => (
          <ScoreRing key={label} label={label} value={SCORES[i]} index={i} progress={progress} />
        ))}
      </div>
    </motion.div>
  );
}

function ScoreRing({ label, value, index, progress }: { label: string; value: number; index: number; progress: MV }) {
  const start = 0.9 + index * 0.012;
  const amount = useTransform(progress, [start, start + 0.05], [0, value / 100]);
  const number = useTransform(amount, (v) => Math.round(v * 100));
  return (
    <div className="flex w-[62px] flex-col items-center gap-1.5">
      <div className="relative size-12">
        <svg viewBox="0 0 48 48" className="size-full -rotate-90">
          <circle cx="24" cy="24" r="20" fill="rgb(12 206 107 / 0.1)" stroke="rgb(12 206 107 / 0.18)" strokeWidth="4" />
          <motion.circle cx="24" cy="24" r="20" fill="none" stroke="#0cce6b" strokeWidth="4" strokeLinecap="round" style={{ pathLength: amount }} />
        </svg>
        <motion.span className="absolute inset-0 flex items-center justify-center font-display text-[14px] font-semibold text-[#5ee07a] tabular-nums">
          {number}
        </motion.span>
      </div>
      <span dir="auto" className="text-center text-[9px] leading-tight text-silver-300">
        {label}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Extras                                                             */
/* ------------------------------------------------------------------ */

const TOKENS = [
  { text: "<html>", x: 760, y: 10, z: 260, speed: 1 },
  { text: "{ design }", x: -60, y: 60, z: 320, speed: -1 },
  { text: "npm run build", x: 600, y: 440, z: 200, speed: 0.8 },
  { text: "flex · grid", x: 770, y: 220, z: 150, speed: -0.9 },
  { text: "seo: true", x: 200, y: -60, z: 420, speed: 0.6 },
  { text: "git push", x: 120, y: 470, z: 300, speed: -0.6 },
];

function FloatingToken({
  text,
  x,
  y,
  z,
  speed,
  progress,
  billboard,
}: (typeof TOKENS)[number] & { progress: MV; billboard: MotionValue<string> }) {
  const drift = useTransform(progress, [0, 1], [0, 160 * speed]);
  const transform = useMotionTemplate`translate3d(0, ${drift}px, ${z}px) ${billboard}`;
  return (
    <motion.span
      style={{ left: x, top: y, transform }}
      className="absolute rounded-md border border-brand-300/30 bg-ink-900/80 px-2.5 py-1 font-mono text-xs whitespace-nowrap text-brand-200 shadow-[0_0_24px_-6px_rgb(72_227_250/0.6)]"
    >
      {text}
    </motion.span>
  );
}

/* Static twinkling dots for depth behind the scene. */
const STAR_POSITIONS = [
  [8, 22], [18, 70], [27, 38], [35, 85], [44, 15], [52, 62], [61, 30], [68, 78], [76, 12], [83, 55], [90, 34], [95, 82], [57, 90], [12, 48], [72, 45], [40, 52],
];

function Stars() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {STAR_POSITIONS.map(([x, y], i) => (
        <span
          key={i}
          className="build-twinkle absolute size-[3px] rounded-full bg-brand-100"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 6) * 0.7}s` }}
        />
      ))}
    </div>
  );
}
