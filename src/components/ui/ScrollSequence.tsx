"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll-driven 3D: a pre-rendered frame sequence (from Blender or a live WebGL
 * scene) drawn on a canvas that follows the scroll position, like a video you
 * scrub with the page.
 *
 * - Frames load only when the section gets close, coarse first (every 16th
 *   frame) then finer, so scrubbing works almost at once and sharpens quickly.
 * - Frames are decoded in the background, a few ahead of the scroll, and only
 *   decoded frames are drawn: scrolling never waits for an image to unpack.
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
  /**
   * Start downloading right away instead of when the section gets close, and report the
   * progress: the section gets `data-seq-loaded` / `data-seq-total` / `data-seq-first` (the
   * frames that are enough to start: every 8th) and fires a bubbling `seqprogress` event
   * (see Preloader). The remaining frames follow in the background at low priority.
   */
  preload?: boolean;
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
  /** How many of them make a first complete, coarse pass. */
  let first = length;
  for (let stride = 16; stride >= 1; stride = Math.floor(stride / 2)) {
    for (let i = 0; i < length; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
    if (stride === 8) first = order.length;
    if (stride === 1) break;
  }
  return { order, first };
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
  preload = false,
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
    // on a slow connection or with data saving on: half the frames, never the sharp set
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const saveData = Boolean(connection?.saveData) || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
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
    /** Downloaded frames, still compressed (about 50–100 KB each). */
    let blobs: (Blob | null)[] = [];
    /** Decoded frames around the scroll position, ready to draw without any work. */
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    /** The bitmap on the canvas now (kept alive until another replaces it). */
    let shown: ImageBitmap | null = null;
    let dirty = true;
    let frameW = 0;
    let frameH = 0;
    let ahead = 6;
    let behind = 3;
    let wantW = 0;
    let generation = 0;
    let started = false;
    let current = 0;
    let target = 0;
    let raf = 0;
    const MAX_DECODES = 3;

    const indexOf = (p: number) => Math.round(p * (list.length - 1));

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, canvas!.clientWidth);
      const ch = Math.max(1, canvas!.clientHeight);
      wantW = cw * dpr;
      // never more canvas pixels than the frames have: a bigger canvas only costs time, the
      // browser scales it up just as well
      let k = dpr;
      if (frameW) k = Math.min(k, fit === "cover" ? Math.min(frameW / cw, frameH / ch) : Math.max(frameW / cw, frameH / ch));
      const w = Math.max(1, Math.round(cw * k));
      const h = Math.max(1, Math.round(ch * k));
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w;
        canvas!.height = h;
        dirty = true;
      }
    }

    function paint(bm: ImageBitmap) {
      const cw = canvas!.width;
      const ch = canvas!.height;
      const ir = bm.width / bm.height;
      let w: number;
      let h: number;
      if ((fit === "cover") === ir > cw / ch) {
        h = ch;
        w = h * ir;
      } else {
        w = cw;
        h = w / ir;
      }
      ctx!.fillStyle = "#040d1d";
      ctx!.fillRect(0, 0, cw, ch);
      ctx!.drawImage(bm, (cw - w) / 2, (ch - h) / 2, w, h);
      if (!shown) section!.dataset.seqReady = "true";
      if (shown && shown !== bm && ![...bitmaps.values()].includes(shown)) shown.close();
      shown = bm;
      dirty = false;
    }

    /** Draw the decoded frame closest to the scroll position. Never decodes here, so it never blocks. */
    function draw() {
      if (!list.length) return;
      const want = indexOf(current);
      let bm: ImageBitmap | undefined;
      for (let d = 0; d < list.length && !bm; d++) bm = bitmaps.get(want - d) ?? bitmaps.get(want + d);
      if (bm && (bm !== shown || dirty)) paint(bm);
      else if (dirty && shown) paint(shown);
    }

    function evict(i: number) {
      const bm = bitmaps.get(i);
      bitmaps.delete(i);
      if (bm && bm !== shown) bm.close();
    }

    function decode(i: number) {
      const gen = generation;
      decoding.add(i);
      // decoded off the main thread, unlike drawing an <img> that is not decoded yet
      createImageBitmap(blobs[i]!).then(
        (bm) => {
          decoding.delete(i);
          if (disposed || gen !== generation) return bm.close();
          if (bm.width !== frameW || bm.height !== frameH) {
            frameW = bm.width;
            frameH = bm.height;
            // keep about 110 MB of decoded frames on computers, 50 MB on phones (more stalls the GPU)
            const n = Math.min(12, Math.max(5, Math.floor((set === mobile ? 5e7 : 1.1e8) / (frameW * frameH * 4))));
            behind = Math.max(2, Math.floor(n / 3));
            ahead = n - behind;
            size();
          }
          bitmaps.set(i, bm);
          pump();
          schedule();
        },
        () => {
          decoding.delete(i);
          blobs[i] = null;
          pump();
        },
      );
    }

    /** Keep the frames just ahead of the scroll decoded, and free the ones far behind. */
    function pump() {
      if (!list.length || disposed) return;
      const c = indexOf(target);
      const dir = target >= current ? 1 : -1;
      for (const i of [...bitmaps.keys()]) if (i < c - (dir > 0 ? behind : ahead) - 1 || i > c + (dir > 0 ? ahead : behind) + 1) evict(i);
      let near = false;
      for (let d = 0; d <= ahead; d++) {
        for (const i of d === 0 ? [c] : d <= behind ? [c + dir * d, c - dir * d] : [c + dir * d]) {
          if (i < 0 || i >= list.length) continue;
          if (bitmaps.has(i) || decoding.has(i)) near = true;
          else if (blobs[i] && decoding.size < MAX_DECODES) {
            decode(i);
            near = true;
          }
        }
      }
      // nothing downloaded near here yet: decode the closest frame there is
      if (!near && !decoding.size) {
        for (let d = 1; d < list.length; d++) {
          const i = blobs[c - d] ? c - d : blobs[c + d] ? c + d : -1;
          if (i >= 0) {
            if (!bitmaps.has(i)) decode(i);
            break;
          }
        }
      }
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
      current = reduce || Math.abs(diff) < 0.0005 ? target : current + diff * 0.28;
      draw();
      paintOverlays(current);
      if (current !== target) raf = requestAnimationFrame(tick);
    }

    function schedule() {
      readScroll();
      pump();
      if (!raf) raf = requestAnimationFrame(tick);
    }

    /** Frame set and folder for the current screen. */
    function pick() {
      const next = mq?.matches && mobile ? mobile : desktop;
      const hd = next.hd && !saveData && wantW >= next.hd.minWidth;
      return { next, nextFolder: hd ? next.hd!.src : next.src };
    }

    function load() {
      const gen = ++generation;
      const { next: chosen, nextFolder } = pick();
      set = chosen;
      folder = nextFolder;
      list = frameList(set, saveData);
      blobs = new Array(list.length).fill(null);
      // the frame on the canvas stays there until a new one is ready
      for (const i of [...bitmaps.keys()]) evict(i);
      decoding.clear();
      const { order: queue, first } = loadOrder(list.length);
      const total = list.length;
      let active = 0;
      let done = 0;
      const report = () => {
        section!.dataset.seqLoaded = String(done);
        section!.dataset.seqTotal = String(total);
        section!.dataset.seqFirst = String(first);
        section!.dispatchEvent(new CustomEvent("seqprogress", { bubbles: true, detail: { loaded: done, total } }));
      };
      report();
      const next = () => {
        // the first pass is quick; after it, fewer downloads at a time leave room for the page
        while (!disposed && gen === generation && active < (total - queue.length < first ? 6 : 4) && queue.length) {
          const opening = total - queue.length < (preload ? first : 2);
          const i = queue.shift()!;
          active++;
          // after the first frames, never compete with the page's own images and scripts
          const priority: RequestPriority = opening ? "auto" : "low";
          fetch(frameUrl(folder, list[i]), { priority })
            .then((r) => (r.ok ? r.blob() : null))
            .catch(() => null)
            .then((blob) => {
              active--;
              if (disposed || gen !== generation) return;
              blobs[i] = blob;
              done++;
              report();
              if (blob) pump();
              next();
            });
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
    if (preload) {
      started = true;
      size();
      load();
    }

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
      for (const bm of bitmaps.values()) bm.close();
      bitmaps.clear();
      shown?.close();
    };
  }, [desktop, mobile, mobileQuery, fit, preload]);

  const viewport = (
    <div className={viewportClassName}>
      {poster ? <div className="absolute inset-0 transition-opacity duration-700 group-data-[seq-ready=true]/seq:opacity-0">{poster}</div> : null}
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 group-data-[seq-ready=true]/seq:opacity-100" />
      {frameOverlay}
    </div>
  );

  return (
    <section ref={sectionRef} aria-label={label} data-seq-preload={preload || undefined} className={`group/seq relative ${className}`}>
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
