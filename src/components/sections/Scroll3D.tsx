import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { LinkButton } from "@/components/ui/Button";
import { Preloader } from "@/components/ui/Preloader";
import { ScrollSequence } from "@/components/ui/ScrollSequence";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";

/** Frames rendered in Blender (Cycles): see scripts/scroll3d/scene.py. */
const FRAMES = {
  // 1600 px frames, or the 2560 px originals on wide and high-density screens
  desktop: {
    src: "/scroll/shabaka-v4/desktop",
    count: 150,
    hd: { src: "/scroll/shabaka-v4/desktop-hd", minWidth: 1760 },
  },
  mobile: { src: "/scroll/shabaka-v4/mobile", count: 150, step: 2 },
};

/**
 * Home page showcase: a laptop opens, the website on its screen peels off into
 * 3D layers, flows into a phone, and a network lights up. Scrubbed by scroll.
 */
export function Scroll3D({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.home.scroll3d;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const windows: [number, number][] = [
    [0.13, 0.3],
    [0.37, 0.58],
    [0.65, 0.8],
  ];

  return (
    <>
      {/* a short loading screen while the first frames arrive; the rest load in the background */}
      <Preloader label={t.loading} />
      <ScrollSequence
        preload
        label={t.label}
        desktop={FRAMES.desktop}
        mobile={FRAMES.mobile}
        className="h-[560vh]"
        viewportClassName="absolute inset-0"
        poster={
          <>
            <Image
              src={`${FRAMES.desktop.src}/0001.webp`}
              alt=""
              fill
              sizes="100vw"
              className="object-cover [@media(max-aspect-ratio:1/1)]:hidden"
            />
            <Image
              src={`${FRAMES.mobile.src}/0001.webp`}
              alt=""
              fill
              sizes="100vw"
              className="hidden object-cover [@media(max-aspect-ratio:1/1)]:block"
            />
          </>
        }
      >
        {/* blend into the page above and below, and keep the text readable */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-ink-950 via-ink-950/70 to-transparent [@media(max-aspect-ratio:1/1)]:h-[34%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 hidden h-[44%] bg-gradient-to-b from-ink-950/90 via-ink-950/50 to-transparent [@media(max-aspect-ratio:1/1)]:block"
        />

        <div className="absolute inset-0 flex flex-col">
          <div className="container-x relative flex flex-1 flex-col pt-[calc(var(--header-h)+1.5rem)] pb-14 sm:pb-16">
            {/* intro */}
            <div
              data-seq-from="0"
              data-seq-to="0.08"
              className="absolute inset-x-0 bottom-14 flex flex-col items-center px-5 text-center will-change-transform sm:bottom-20 [@media(max-aspect-ratio:1/1)]:top-[calc(var(--header-h)+1rem)] [@media(max-aspect-ratio:1/1)]:bottom-auto"
            >
              <Eyebrow>{t.eyebrow}</Eyebrow>
              <h2 className="mt-5 max-w-3xl font-display text-4xl leading-[1.05] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl rtl:leading-[1.3] rtl:tracking-normal">
                {t.title}
              </h2>
              <span className="mt-6 inline-flex items-center gap-3 text-xs tracking-[0.2em] text-silver-300 uppercase rtl:tracking-normal">
                <span className="relative flex h-8 w-5 justify-center rounded-full border border-silver-300/40">
                  <span className="mt-1.5 h-1.5 w-0.5 animate-bounce rounded-full bg-glow" />
                </span>
                {t.hint}
              </span>
            </div>

            {/* chapters */}
            {t.chapters.map((chapter, i) => (
              <div
                key={chapter.kicker}
                data-seq-from={windows[i][0]}
                data-seq-to={windows[i][1]}
                className="absolute inset-x-5 bottom-16 isolate max-w-md will-change-transform [text-shadow:0_2px_20px_rgb(4_13_29/0.9),0_0_2px_rgb(4_13_29/0.6)] sm:inset-x-8 sm:bottom-20 lg:bottom-24 [@media(max-aspect-ratio:1/1)]:top-[calc(var(--header-h)+1rem)] [@media(max-aspect-ratio:1/1)]:bottom-auto"
              >
                {/* soft shade, so the caption never mixes with the text on the 3D screens */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-64 -inset-y-28 -z-10 bg-[radial-gradient(closest-side,rgb(4_13_29/0.96)_52%,rgb(4_13_29/0.7)_72%,transparent)] [@media(max-aspect-ratio:1/1)]:hidden"
                />
                <span className="font-brand text-xs tracking-[0.2em] text-glow uppercase rtl:font-arabic rtl:tracking-normal">
                  {chapter.kicker}
                </span>
                <h3 className="mt-3 font-display text-3xl leading-[1.1] font-semibold text-white sm:text-4xl rtl:leading-[1.35]">
                  {chapter.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-silver-200 sm:text-lg">
                  {chapter.text}
                </p>
              </div>
            ))}

            {/* final call to action */}
            <div
              data-seq-from="0.86"
              data-seq-to="1"
              className="absolute inset-x-5 bottom-14 flex flex-col items-center text-center will-change-transform [text-shadow:0_2px_24px_rgb(4_13_29/0.9)] sm:bottom-20"
            >
              <h3 className="max-w-2xl font-display text-3xl leading-[1.1] font-semibold text-white sm:text-4xl lg:text-5xl rtl:leading-[1.35]">
                {t.finalTitle}
              </h3>
              <p className="mt-4 text-base text-silver-200 sm:text-lg">
                {t.finalText}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <LinkButton href={localePath(locale, "/consultation")} size="lg">
                  {t.primary}
                  <Arrow className="size-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton
                  href={localePath(locale, "/work/mwm-interior")}
                  variant="secondary"
                  size="lg"
                >
                  {t.secondary}
                  <ArrowUpRight
                    className="size-4 rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </LinkButton>
              </div>
            </div>
          </div>

          {/* progress */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-px bg-brand-200/10"
          >
            <div
              data-seq-bar
              className="h-full origin-left scale-x-0 bg-gradient-to-r from-brand-400 to-glow rtl:origin-right"
            />
          </div>
        </div>
      </ScrollSequence>
    </>
  );
}
