"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll-driven 3D: a pre-rendered frame sequence (from Blender or a live WebGL
 * scene) drawn on a canvas that follows the scroll position, like a video you
 * scrub with the page.
 *
 * - Frames load only when the section gets close, coarse first (every 16th
 *   frame) then finer, so scrubbing works almost at once and sharpens quickly.
 * - Phones get their own portrait frames, and only every `step`-th of them.
 * - Big or high-density screens switch to a sharper `hd` folder, so frames are
 *   never stretched past their real resolution.
 * - Overlays: any child element with `data-seq-from` / `data-seq-to` (0..1)
 *   fades in and out with the scroll; `data-seq-bar` is scaled as a progress bar.
 */

export type FrameSet = {
  /** Folder that holds 0001.webp, 0002.webp… */
  src: string;
  count: number;
  /** Load every n-th frame (the last frame is always included). */
  step?: number;
  /** Sharper copy of the same frames, used once the canvas is at least `minWidth` device pixels wide. */
  hd?: { src: string; minWidth: number };
};

type Props = {
  desktop: FrameSet;
  mobile?: FrameSet;
  /** Media query that switches to the mobile frames. */
  mobileQuery?: string;
  fit?: "cover" | "contain";
  /** Classes of the outer section: its height is the scroll distance. */
  className?: string;
  /** Classes of the pinned stage. */
  stageClassName?: string;
  /** Classes of the box the frames are drawn in (give it a position). */
  viewportClassName?: string;
  /** Optional device frame around the box (a browser or phone) and what sits above the box in it. */
  frameClassName?: string;
  frameHeader?: ReactNode;
  label: string;
  /** Shown under the canvas until the first frame is drawn (and without JavaScript). */
  poster?: ReactNode;
  /** Rendered inside the frame box, above the canvas. */
  frameOverlay?: ReactNode;
  children?: ReactNode;
};

const frameUrl = (folder: string, n: number) => `${folder}/${String(n).padStart(4, "0")}.webp`;

/** Frame numbers (1-based) this device will use. */
function frameList(set: FrameSet, saveData: boolean) {
  const step = Math.max(1, (set.step ?? 1) * (saveData ? 2 : 1));
  const list: number[] = [];
  for (let n = 1; n <= set.count; n += step) list.push(n);
  if (list[list.length - 1] !== set.count) list.push(set.count);
  return list;
}

/** Load order: first and last, then every 16th, 8th, 4th, 2nd and finally all. */
function loadOrder(length: number) {
  const seen = new Set<number>([0, length - 1]);
  const order = [0, length - 1];
  for (let stride = 16; stride >= 1; stride = Math.floor(stride / 2)) {
    for (let i = 0; i < length; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
    if (stride === 1) break;
  }
  return order;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a || 1));
  return t * t * (3 - 2 * t);
};

export function ScrollSequence({
  desktop,
  mobile,
  mobileQuery = "(max-aspect-ratio: 1/1)",
  fit = "cover",
  className = "",
  stageClassName = "",
  viewportClassName = "relative size-full",
  frameClassName,
  frameHeader,
  label,
  poster,
  frameOverlay,
  children,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!section || !canvas || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const mq = mobile ? matchMedia(mobileQuery) : null;
    const overlays = [...section.querySelectorAll<HTMLElement>("[data-seq-from]")].map((el) => ({
      el,
      from: Number(el.dataset.seqFrom),
      to: Number(el.dataset.seqTo ?? 1),
      // links and buttons must not be reachable while invisible; plain text stays readable to screen readers
      interactive: Boolean(el.querySelector("a, button")),
    }));
    const bars = [...section.querySelectorAll<HTMLElement>("[data-seq-bar]")];

    let disposed = false;
    let set: FrameSet = desktop;
    let folder = "";
    let list: number[] = [];
    let images: (HTMLImageElement | null)[] = [];
    let generation = 0;
    let started = false;
    let drawn = -1;
    let current = 0;
    let target = 0;
    let raf = 0;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas!.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas!.clientHeight * dpr));
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w;
        canvas!.height = h;
        drawn = -1;
      }
    }

    function nearestLoaded(i: number) {
      if (images[i]) return i;
      for (let d = 1; d < images.length; d++) {
        if (images[i - d]) return i - d;
        if (images[i + d]) return i + d;
      }
      return -1;
    }

    function draw() {
      if (!list.length) return;
      const i = nearestLoaded(Math.round(current * (list.length - 1)));
      if (i < 0 || i === drawn) return;
      const img = images[i]!;
      const cw = canvas!.width;
      const ch = canvas!.height;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let w: number;
      let h: number;
      if ((fit === "cover") === ir > cr) {
        h = ch;
        w = h * ir;
      } else {
        w = cw;
        h = w / ir;
      }
      ctx!.imageSmoothingEnabled = true;
      ctx!.imageSmoothingQuality = "high";
      ctx!.fillStyle = "#040d1d";
      ctx!.fillRect(0, 0, cw, ch);
      ctx!.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      if (drawn < 0) section!.dataset.seqReady = "true";
      drawn = i;
    }

    function paintOverlays(p: number) {
      for (const { el, from, to, interactive } of overlays) {
        const fade = 0.035;
        const a = (from <= 0 ? 1 : smooth(from - fade, from, p)) * (to >= 1 ? 1 : 1 - smooth(to, to + fade, p));
        el.style.opacity = String(a);
        if (interactive) el.style.visibility = a < 0.01 ? "hidden" : "visible";
        if (!reduce) el.style.transform = `translate3d(0, ${(1 - a) * (p < from ? 18 : -18)}px, 0)`;
      }
      for (const bar of bars) bar.style.transform = `scaleX(${p})`;
    }

    function readScroll() {
      const rect = section!.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      target = distance > 0 ? clamp01(-rect.top / distance) : 0;
    }

    function tick() {
      raf = 0;
      const diff = target - current;
      current = reduce || Math.abs(diff) < 0.0005 ? target : current + diff * 0.2;
      draw();
      paintOverlays(current);
      if (current !== target) raf = requestAnimationFrame(tick);
    }

    function schedule() {
      readScroll();
      if (!raf) raf = requestAnimationFrame(tick);
    }

    /** Frame set and folder for the current screen. */
    function pick() {
      const next = mq?.matches && mobile ? mobile : desktop;
      const hd = next.hd && !saveData && canvas!.width >= next.hd.minWidth;
      return { next, nextFolder: hd ? next.hd!.src : next.src };
    }

    function load() {
      const gen = ++generation;
      const { next: chosen, nextFolder } = pick();
      // same frames in a sharper folder: keep showing the soft ones until each sharp one arrives
      const upgrade = chosen === set && images.length > 0;
      set = chosen;
      folder = nextFolder;
      list = frameList(set, saveData);
      if (!upgrade) {
        images = new Array(list.length).fill(null);
        drawn = -1;
      }
      const queue = loadOrder(list.length);
      let active = 0;
      const next = () => {
        while (!disposed && gen === generation && active < 6 && queue.length) {
          const i = queue.shift()!;
          const img = new Image();
          img.decoding = "async";
          // after the first frames, never compete with the page's own images and scripts
          if (queue.length < list.length - 2) img.fetchPriority = "low";
          active++;
          img.onload = () => {
            active--;
            if (disposed || gen !== generation) return;
            images[i] = img;
            // a closer frame arrived: repaint
            const want = Math.round(current * (list.length - 1));
            if (drawn < 0 || i === drawn || Math.abs(i - want) < Math.abs(drawn - want)) {
              drawn = -1;
              schedule();
            }
            next();
          };
          img.onerror = () => {
            active--;
            next();
          };
          img.src = frameUrl(folder, list[i]);
        }
      };
      next();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          size();
          load();
          schedule();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(section);

    const ro = new ResizeObserver(() => {
      size();
      // the window grew past the sharp tier: switch up (never down, the sharp frames still look right smaller)
      if (started && set.hd && folder !== set.hd.src && pick().nextFolder === set.hd.src) load();
      schedule();
    });
    ro.observe(canvas);

    const onMedia = () => {
      if (started) load();
    };
    mq?.addEventListener("change", onMedia);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    readScroll();
    current = target;
    paintOverlays(current);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mq?.removeEventListener("change", onMedia);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [desktop, mobile, mobileQuery, fit]);

  const viewport = (
    <div className={viewportClassName}>
      {poster ? <div className="absolute inset-0 transition-opacity duration-700 group-data-[seq-ready=true]/seq:opacity-0">{poster}</div> : null}
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 group-data-[seq-ready=true]/seq:opacity-100" />
      {frameOverlay}
    </div>
  );

  return (
    <section ref={sectionRef} aria-label={label} className={`group/seq relative ${className}`}>
      <div className={`sticky top-0 h-svh overflow-hidden ${stageClassName}`}>
        {frameClassName !== undefined ? (
          <div className={frameClassName} dir="ltr">
            {frameHeader}
            {viewport}
          </div>
        ) : (
          viewport
        )}
        {children}
      </div>
    </section>
  );
}
