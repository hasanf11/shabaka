"use client";

import { Check, Gauge, Lock, Search, Smartphone } from "lucide-react";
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
  const percent = useTransform(progress, (v) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`);

  return (
    <section ref={ref} aria-labelledby="build-title" className="relative h-[540vh] motion-reduce:h-auto">
      <div
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden pt-[var(--header-h)] motion-reduce:static motion-reduce:h-auto motion-reduce:py-20"
      >
        {/* Ambient background */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-30 [mask-image:radial-gradient(70%_60%_at_60%_55%,#000,transparent)]" />

        <div className="container-x grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] items-center gap-4 py-4 lg:grid-cols-12 lg:grid-rows-1 lg:gap-8 lg:py-8">
          {/* Copy + stage list */}
          <div className="relative z-10 flex flex-col items-start lg:col-span-4">
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h2
              id="build-title"
              className="mt-4 font-display text-2xl leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.5rem] rtl:leading-[1.35] rtl:tracking-normal"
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
                    className={`flex-1 rounded-full border px-1 py-1 text-center text-[11px] font-medium transition-colors duration-300 sm:text-xs ${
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
              <span aria-hidden="true" className="absolute start-4 top-4 bottom-4 w-px bg-brand-200/10" />
              <motion.span
                aria-hidden="true"
                style={{ scaleY: barScale }}
                className="absolute start-4 top-4 bottom-4 w-px origin-top bg-brand-300"
              />
              {t.stages.map((stage, i) => {
                const state = i === active ? "active" : i < active ? "done" : "todo";
                return (
                  <li key={stage.label} className="relative flex gap-4">
                    <span
                      className={`relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] tabular-nums transition-colors duration-300 ${
                        state === "active"
                          ? "border-brand-300/70 bg-ink-800 text-white"
                          : state === "done"
                            ? "border-brand-300/40 bg-brand-500/25 text-brand-100"
                            : "border-brand-200/15 bg-ink-900 text-silver-500"
                      }`}
                      dir="ltr"
                    >
                      {state === "done" ? <Check className="size-3.5" aria-hidden="true" /> : String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="pb-3">
                      <p className={`pt-1 font-display text-base font-medium transition-colors duration-300 ${state === "todo" ? "text-silver-500" : "text-white"}`}>
                        {stage.title}
                      </p>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out-expo ${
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
                className={`h-full bg-brand-300 ${rtl ? "origin-right" : "origin-left"}`}
              />
            </div>
            <motion.span dir="ltr" className="w-10 text-end font-mono text-[11px] text-brand-200 tabular-nums">
              {percent}
            </motion.span>
          </div>
          <motion.div
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute -top-12 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs text-silver-400"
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
  const tiltAmount = useTransform(progress, [0.86, 0.95], [0, 1]);
  const springX = useSpring(pointerX, { stiffness: 80, damping: 18 });
  const springY = useSpring(pointerY, { stiffness: 80, damping: 18 });
  const tiltY = useTransform([springX, tiltAmount], ([x, a]: number[]) => x * 6 * a);
  const tiltX = useTransform([springY, tiltAmount], ([y, a]: number[]) => y * -4 * a);
  const tilt = useMotionTemplate`rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

  /* Gap between the exploded layers; collapses to 0 when the site launches. */
  const spread = useTransform(progress, [0.02, 0.14, 0.76, LAUNCH], [30, 80, 80, 0]);
  const shadowOpacity = useTransform(progress, [0, 0.76, 0.9], [0.55, 0.7, 0.35]);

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
          <Layer index={1} progress={progress} spread={spread} label="02 Wireframe">
            <WireframeLayer progress={progress} />
          </Layer>
          <Layer index={2} progress={progress} spread={spread} label="03 Content">
            <ContentLayer t={t} rtl={rtl} />
          </Layer>
          <Layer index={3} progress={progress} spread={spread} label="04 Design">
            <DesignLayer progress={progress} rtl={rtl} />
          </Layer>
          <Layer index={4} progress={progress} spread={spread}>
            <LaunchLayer t={t} rtl={rtl} progress={progress} />
          </Layer>

          <Phone t={t} rtl={rtl} progress={progress} />

          {/* Code editor that types the page, always facing the camera */}
          <CodeEditor progress={progress} billboard={billboard} />
        </motion.div>
      </motion.div>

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
          className="absolute inset-0 rounded-2xl border border-brand-200/15 bg-brand-300/[0.03]"
        >
          <MeasureLabel className="absolute top-3 right-4">{label}</MeasureLabel>
        </motion.div>
      ) : null}
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Layers — all share the same 720×450 coordinate space               */
/* ------------------------------------------------------------------ */

const NAV = { top: 44, height: 28 };
const HERO = { left: 40, top: 100, width: 332, height: 180 };
const MEDIA = { left: 400, top: 100, width: 280, height: 180 };
const CARDS = [40, 260, 480].map((left) => ({ left, top: 304, width: 200, height: 112 }));

function BlueprintLayer({ progress }: { progress: MV }) {
  const gridOpacity = useTransform(progress, [0.76, LAUNCH], [1, 0]);
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl border border-brand-300/25 bg-ink-950 shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)]">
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
        <MeasureLabel className="absolute right-4 bottom-3">01 Blueprint</MeasureLabel>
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
      <div className={dashed} style={HERO}>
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
      <div className={dashed} style={MEDIA}>
        <svg className="absolute inset-0 size-full text-brand-300/50" preserveAspectRatio="none" viewBox="0 0 100 100">
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {CARDS.map((card) => (
        <div key={card.left} className={dashed} style={card}>
          <div className="m-3 size-8 rounded-md border border-dashed border-brand-300/50" />
        </div>
      ))}
    </motion.div>
  );
}

const CARD_ICONS = [Gauge, Smartphone, Search];

function ContentLayer({ t, rtl }: { t: BuildText; rtl: boolean }) {
  return (
    <div className="absolute inset-0">
      {/* Nav */}
      <div className="absolute flex items-center gap-2" style={{ left: 40, top: NAV.top, height: NAV.height }}>
        <span className="flex size-6 items-center justify-center rounded-md bg-brand-300 text-[11px] font-semibold text-ink-950">N</span>
        <span dir="auto" className="font-display text-[14px] font-medium text-white">
          {t.mockBrand}
        </span>
      </div>
      <div className="absolute flex items-center gap-5" style={{ right: 40, top: NAV.top, height: NAV.height }}>
        {t.mockNav.slice(0, 3).map((link, i) => (
          <span key={link} dir="auto" className={`text-[11px] ${i === 0 ? "text-white" : "text-silver-400"}`}>
            {link}
          </span>
        ))}
        <span dir="auto" className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white">
          {t.mockNav[3]}
        </span>
      </div>

      {/* Hero copy */}
      <div dir="auto" className="absolute flex flex-col items-start" style={HERO}>
        <p className={`font-display text-[36px] font-medium text-white ${rtl ? "leading-[1.35]" : "leading-[1.08] tracking-tight"}`}>{t.mockHeadline}</p>
        <p className="mt-3 max-w-[280px] text-[13px] leading-relaxed text-silver-300">{t.mockSub}</p>
        <div className="mt-5 flex gap-2">
          <span className="inline-flex h-8 items-center rounded-full bg-brand-300 px-4 text-[12px] font-medium text-ink-950">{t.mockCta}</span>
          <span className="inline-flex h-8 items-center rounded-full border border-white/10 px-4 text-[12px] font-medium text-white">{t.mockSecondary}</span>
        </div>
      </div>

      {/* Media: the one rich moment, an analytics card */}
      <div className="absolute overflow-hidden rounded-xl border border-white/10 bg-ink-850" style={MEDIA}>
        <div dir="auto" className="px-4 pt-4">
          <p className="text-[11px] text-silver-400">{t.mockChart}</p>
          <p className="mt-1 font-display text-[24px] font-medium text-white tabular-nums" dir="ltr">
            $48,920
          </p>
          <p className="mt-0.5 text-[11px] text-silver-400">
            <bdi dir="ltr" className="font-medium text-[#5ee07a] tabular-nums">
              +128%
            </bdi>{" "}
            {t.mockChange}
          </p>
        </div>
        <svg viewBox="0 0 280 100" className="absolute bottom-0 left-0 h-[100px] w-full">
          <defs>
            <linearGradient id="bs-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#48e3fa" stopOpacity="0.22" />
              <stop offset="1" stopColor="#48e3fa" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2].map((i) => (
            <line key={i} x1="0" x2="280" y1={24 + i * 28} y2={24 + i * 28} stroke="rgb(150 214 255 / 0.06)" />
          ))}
          {[18, 30, 24, 40, 36, 52, 60].map((h, i) => (
            <rect key={i} x={18 + i * 37} y={96 - h} width="12" height={h} rx="2" fill="rgb(200 210 223 / 0.08)" />
          ))}
          <path d="M0 84 C30 80 45 62 75 66 S120 54 150 44 S200 36 220 24 S260 14 280 8 L280 100 L0 100 Z" fill="url(#bs-area)" />
          <path d="M0 84 C30 80 45 62 75 66 S120 54 150 44 S200 36 220 24 S260 14 280 8" fill="none" stroke="#48e3fa" strokeWidth="2" />
          <circle cx="220" cy="24" r="4" fill="#0a1c3a" stroke="#48e3fa" strokeWidth="2" />
        </svg>
      </div>

      {/* Cards */}
      {CARDS.map((card, i) => {
        const Icon = CARD_ICONS[i];
        return (
          <div key={card.left} dir="auto" className="absolute rounded-xl border border-white/10 bg-ink-850 p-4" style={card}>
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/5 text-silver-300">
              <Icon className="size-4" strokeWidth={1.5} />
            </span>
            <p className="mt-3 text-[13px] font-medium text-white">{t.mockCards[i]}</p>
            <span className="mt-2 block h-1.5 w-36 rounded-full bg-silver-300/20" />
            <span className="mt-1.5 block h-1.5 w-28 rounded-full bg-silver-300/20" />
          </div>
        );
      })}
    </div>
  );
}

/* Design layer: the spec sheet, spacing, type and colour marked up in blueprint ink. */
function DesignLayer({ progress, rtl }: { progress: MV; rtl: boolean }) {
  const opacity = useTransform(progress, [0.76, 0.86], [1, 0]);
  const gapX = HERO.left + 220;
  return (
    <motion.div style={{ opacity }} className="pointer-events-none absolute inset-0 font-mono text-[10px] text-brand-200 tabular-nums">
      {/* Gap between hero and cards */}
      <span className="absolute w-px bg-brand-300/70" style={{ left: gapX, top: HERO.top + HERO.height, height: CARDS[0].top - HERO.top - HERO.height }}>
        <span className="absolute -top-px -left-1 h-px w-2 bg-brand-300/70" />
        <span className="absolute -bottom-px -left-1 h-px w-2 bg-brand-300/70" />
        <span className="absolute top-1/2 left-2 -translate-y-1/2">24</span>
      </span>
      {/* Gap between cards */}
      <span className="absolute h-px bg-brand-300/70" style={{ left: CARDS[0].left + CARDS[0].width, top: CARDS[0].top + 56, width: CARDS[1].left - CARDS[0].left - CARDS[0].width }}>
        <span className="absolute -top-1 -left-px h-2 w-px bg-brand-300/70" />
        <span className="absolute -top-1 -right-px h-2 w-px bg-brand-300/70" />
        <span className="absolute -top-4 left-1/2 -translate-x-1/2">20</span>
      </span>
      {/* Type spec */}
      <span className="absolute" style={{ left: HERO.left, top: HERO.top - 20 }}>
        {rtl ? "Readex Pro" : "Sora"} 36 / 500
      </span>
      {/* Palette */}
      <span className="absolute flex gap-3" style={{ left: MEDIA.left, top: MEDIA.top - 20 }}>
        {["#48E3FA", "#0A1C3A", "#C8D2DF"].map((hex) => (
          <span key={hex} className="flex items-center gap-1">
            <span className="size-2.5 rounded-sm ring-1 ring-white/20" style={{ background: hex }} />
            {hex}
          </span>
        ))}
      </span>
      {/* Corner radius */}
      <span className="absolute size-4 rounded-tl-xl border-t border-l border-brand-300/80" style={{ left: CARDS[2].left - 1, top: CARDS[2].top - 1 }} />
      <span className="absolute" style={{ left: CARDS[2].left + 20, top: CARDS[2].top - 16 }}>
        r 12
      </span>
    </motion.div>
  );
}

function LaunchLayer({ t, rtl, progress }: { t: BuildText; rtl: boolean; progress: MV }) {
  const frame = useTransform(progress, [0.84, 0.95], [0, 1]);
  const sweep = useTransform(progress, [0.86, 0.97], ["-60%", "160%"]);
  const cursorX = useTransform(progress, [0.86, 0.97], [260, 0]);
  const cursorY = useTransform(progress, [0.86, 0.97], [120, 0]);
  const cursorOpacity = useTransform(progress, [0.84, 0.88], [0, 1]);
  const loading = useTransform(progress, [0.76, LAUNCH], [0, 1]);
  return (
    <div className="pointer-events-none absolute inset-0 rounded-2xl">
      {/* Browser chrome */}
      <div className="absolute inset-x-0 top-0 flex h-8 items-center gap-3 overflow-hidden rounded-t-2xl border-b border-white/10 bg-ink-900 px-4">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex h-5 w-64 items-center justify-center gap-1.5 rounded-md bg-white/5 font-mono text-[10px] text-silver-300">
          <Lock className="size-2.5 text-silver-400" strokeWidth={1.5} />
          {t.url}
        </span>
        <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#5ee07a]">
          <span className="size-1.5 rounded-full bg-[#5ee07a]" />
          {t.live}
        </span>
        {/* Page-load bar */}
        <motion.span style={{ scaleX: loading }} className="absolute bottom-0 left-0 h-px w-full origin-left bg-brand-300" />
      </div>
      {/* One pass of light across the glass as it settles */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <motion.div
          style={{ left: sweep }}
          className="absolute -top-1/4 h-[150%] w-40 -translate-x-1/2 rotate-[20deg] bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
        />
      </div>
      {/* Finished frame */}
      <motion.div style={{ opacity: frame }} className="absolute -inset-px rounded-2xl border border-white/15 shadow-[0_48px_120px_-40px_rgb(0_0_0/0.95)]" />
      {/* Cursor heading for the CTA */}
      <motion.svg
        style={{ x: cursorX, y: cursorY, opacity: cursorOpacity, left: rtl ? HERO.left + HERO.width - 40 : HERO.left + 72, top: HERO.top + (rtl ? 120 : 160) }}
        width="20"
        height="20"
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

function Phone({ t, rtl, progress }: { t: BuildText; rtl: boolean; progress: MV }) {
  const opacity = useTransform(progress, [0.86, 0.9], [0, 1]);
  const x = useTransform(progress, [0.86, 0.95], [rtl ? -220 : 220, 0]);
  const z = useTransform(progress, [0.86, 0.95], [260, 88]);
  const transform = useMotionTemplate`translate3d(${x}px, 0, ${z}px)`;
  return (
    <motion.div
      style={{ opacity, transform, left: rtl ? -40 : 596, top: 148 }}
      className="absolute h-[328px] w-[164px] rounded-[28px] border-4 border-[#1b2a44] bg-ink-950 p-2 shadow-[0_40px_80px_-24px_rgb(0_0_0/0.9)] ring-1 ring-white/10"
    >
      <span className="absolute top-2 left-1/2 h-3 w-12 -translate-x-1/2 rounded-full bg-black" />
      <div dir="auto" className="flex h-full flex-col overflow-hidden rounded-[20px] bg-ink-900 px-3 pt-7">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1">
            <span className="size-3.5 rounded bg-brand-300" />
            <span className="text-[9px] font-medium text-white">{t.mockBrand}</span>
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="h-px w-3 bg-white" />
            <span className="h-px w-3 bg-white" />
            <span className="h-px w-2 bg-white" />
          </span>
        </div>
        <p className={`mt-4 font-display text-[18px] font-medium text-white ${rtl ? "leading-[1.35]" : "leading-[1.1]"}`}>{t.mockHeadline}</p>
        <p className="mt-2 text-[9px] leading-snug text-silver-300">{t.mockSub}</p>
        <span className="mt-3 inline-flex h-6 w-fit items-center rounded-full bg-brand-300 px-3 text-[9px] font-medium text-ink-950">{t.mockCta}</span>
        <div className="relative mt-3 h-[68px] overflow-hidden rounded-lg border border-white/10 bg-ink-850">
          <svg viewBox="0 0 140 68" className="absolute inset-0 size-full" preserveAspectRatio="none">
            <path d="M0 56 C20 52 30 40 50 42 S80 28 100 22 S125 12 140 8 L140 68 L0 68 Z" fill="rgb(72 227 250 / 0.14)" />
            <path d="M0 56 C20 52 30 40 50 42 S80 28 100 22 S125 12 140 8" fill="none" stroke="#48e3fa" strokeWidth="1.5" />
          </svg>
        </div>
        {t.mockCards.slice(0, 2).map((card) => (
          <div key={card} className="mt-2 flex items-center gap-2 rounded-lg border border-white/10 bg-ink-850 p-2">
            <span className="size-4 rounded bg-white/10" />
            <span className="text-[9px] font-medium text-white">{card}</span>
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
      className="absolute w-[330px] overflow-hidden rounded-xl border border-brand-200/20 bg-[#050f22] shadow-[0_32px_80px_-24px_rgb(0_0_0/0.9)]"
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

/* Signature: a small blueprint dimension mark in front of a mono label. */
function MeasureLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`flex items-center gap-2 font-mono text-[10px] text-brand-200/80 ${className}`}>
      <span className="flex items-center">
        <span className="h-2 w-px bg-brand-300/70" />
        <span className="h-px w-3 bg-brand-300/70" />
      </span>
      {children}
    </span>
  );
}
