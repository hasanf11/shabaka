"use client";

import { useEffect, useRef, useState } from "react";
import { Orbit } from "./Orbit";
import { Wordmark } from "./Wordmark";

/** Set once the loader has finished: going back to the page in the same visit skips it. */
let finishedOnce = false;

/**
 * Full-screen loading screen with the SHABAKA orbit. A ring around the globe fills
 * while the first frames of the 3D scroll sequence (`<ScrollSequence preload>`) download,
 * then the screen fades away and the page can scroll.
 *
 * It waits only for the first coarse pass (enough for the animation to work from start to
 * end), and never past `maxWait` after the page was opened. The other frames keep loading
 * in the background while the visitor reads the first screen.
 */
export function Preloader({
  label,
  minShow = 500,
  maxWait = 2800,
}: {
  label: string;
  minShow?: number;
  /** Milliseconds since the page was opened, not since this script started. */
  maxWait?: number;
}) {
  // the same on the server and at hydration (a fresh page always shows it); only a
  // client-side return to the page reads true
  const [state, setState] = useState<"loading" | "leaving" | "gone">(() =>
    finishedOnce ? "gone" : "loading",
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (finishedOnce) return;
    // the script is in charge: the CSS fallback for a page without it stands down
    rootRef.current?.setAttribute("data-js", "");
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevGutter = html.style.scrollbarGutter;
    html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
    const unlock = () => {
      html.style.overflow = prevOverflow;
      html.style.scrollbarGutter = prevGutter;
    };

    const section = document.querySelector<HTMLElement>("[data-seq-preload]");
    const start = performance.now();
    let last = start;
    let target = 0;
    let shown = 0;
    let lastPct = -1;
    let raf = 0;
    let timer = 0;

    const read = () => {
      const loaded = Number(section?.dataset.seqLoaded ?? 0);
      const first = Number(section?.dataset.seqFirst ?? 0);
      target = first ? Math.min(1, loaded / first) : 0;
    };

    const finish = () => {
      finishedOnce = true;
      unlock();
      setState("leaving");
      timer = window.setTimeout(() => setState("gone"), 700);
    };

    const frame = () => {
      // eased by time, not by frame: a slow device must not wait longer once the frames are in
      const now = performance.now();
      shown += (target - shown) * (1 - Math.exp(-(now - last) / 110));
      last = now;
      if (target - shown < 0.005) shown = target;
      const pct = Math.floor(shown * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        ringRef.current?.style.setProperty(
          "stroke-dashoffset",
          String(100 - shown * 100),
        );
        if (pctRef.current) pctRef.current.textContent = `${pct}%`;
        rootRef.current?.setAttribute("aria-valuenow", String(pct));
      }
      const ready =
        !section || (shown >= 1 && section.dataset.seqReady === "true");
      // performance.now() counts from the moment the page was opened
      if ((ready && now - start >= minShow) || (now >= maxWait && now - start >= 250)) return finish();
      raf = requestAnimationFrame(frame);
    };

    read();
    document.addEventListener("seqprogress", read);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      document.removeEventListener("seqprogress", read);
      unlock();
    };
  }, [minShow, maxWait]);

  if (state === "gone") return null;

  return (
    <div
      id="preloader"
      ref={rootRef}
      data-state={state}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="group/pre fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-ink-950 px-6 transition-[opacity,visibility] duration-700 ease-out-expo data-[state=leaving]:invisible data-[state=leaving]:opacity-0"
    >
      {/* without JavaScript nothing would ever hide it */}
      <noscript>
        <style>{"#preloader{display:none!important}"}</style>
      </noscript>
      <div
        aria-hidden="true"
        className="absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-[44rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/10 blur-[120px]"
      />

      <div className="relative w-[min(64vw,20rem)] transition-transform duration-700 ease-out-expo group-data-[state=leaving]/pre:scale-[1.6]">
        <Orbit
          sizes="20rem"
          preload
          orbitClassName="animate-[spin_2.6s_linear_infinite]"
        >
          {/* progress: the orbit's ring fills as the frames arrive */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="absolute inset-[2%] size-[96%] -rotate-90 overflow-visible"
          >
            <defs>
              <linearGradient id="preloader-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#48e3fa" />
                <stop offset="100%" stopColor="#2fa9f5" />
              </linearGradient>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="50"
              fill="none"
              stroke="rgb(150 214 255 / 0.08)"
              strokeWidth="0.7"
            />
            <circle
              ref={ringRef}
              cx="50"
              cy="50"
              r="50"
              fill="none"
              stroke="url(#preloader-ring)"
              strokeWidth="1.1"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset="100"
              className="[filter:drop-shadow(0_0_4px_rgb(72_227_250/0.8))]"
            />
          </svg>
        </Orbit>
      </div>

      <div className="relative mt-12 flex flex-col items-center gap-4 text-center transition-[opacity,transform] duration-500 group-data-[state=leaving]/pre:translate-y-3 group-data-[state=leaving]/pre:opacity-0">
        <Wordmark className="text-xl sm:text-2xl" />
        <p className="flex items-center gap-3 text-sm text-silver-300">
          <span>{label}</span>
          <span
            ref={pctRef}
            aria-hidden="true"
            dir="ltr"
            className="min-w-[3.5ch] font-display font-medium text-brand-200 tabular-nums"
          >
            0%
          </span>
        </p>
      </div>
    </div>
  );
}
