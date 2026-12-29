"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll-driven 3D: a pre-rendered frame sequence (from Blender or a live WebGL
 * scene) drawn on a canvas that follows the scroll position, like a video you
 * scrub with the page.
 *
 * - Frames load only when the section gets close, coarse first
 *   (about 20 across the whole scroll) then finer, so scrubbing works almost at once and sharpens quickly.
 * - The picture follows the scroll on a soft spring, so a wheel notch becomes a glide.
 *   Frames are never blended: it shows as a double image on anything with text.
 * - Frames are decoded in the background, along the way from the picture on screen to
 *   the scroll position, and only decoded frames are drawn: scrolling never waits.
 * - Phones get their own portrait frames, and only every `step`-th of them.
 * - Big or high-density screens fade to a sharper `hd` copy of the frame as soon as
 *   the picture rests. The lighter frames do the moving, because they unpack in time.
 * - Overlays: any child element with `data-seq-from` / `data-seq-to` (0..1)
 *   fades in and out with the scroll; `data-seq-bar` is scaled as a progress bar.
 */

export type FrameSet = {
  /** Folder that holds 0001.webp, 0002.webp… */
  src: string;
  count: number;
  /** Load every n-th frame (the last frame is always included). */
  step?: number;
  /** Sharper copy of the same frames, shown at rest once the canvas is at least `minWidth` device pixels wide. */
  hd?: {
    src: string;
    minWidth: number;
    /** Only every n-th frame has a sharp copy (1, 1 + n…); the picture then rests on those. */
    every?: number;
  };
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
   * frames that are enough to start: about 20, or 10 on phones) and fires a bubbling `seqprogress` event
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

/** Load order: first and last, then a coarse pass over the whole sequence, then finer ones until all are in. */
function loadOrder(length: number, coarse: number) {
  const seen = new Set<number>([0, length - 1]);
  const order = [0, length - 1];
  let open = 1;
  while (length / open > coarse) open *= 2;
  /** How many of them make a first complete, coarse pass. */
  let first = length;
  for (let stride = open * 2; stride >= 1; stride /= 2) {
    for (let i = 0; i < length; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
    if (stride === open) first = order.length;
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
  const sharpRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    const top = sharpRef.current;
    if (!section || !canvas || !ctx || !top) return;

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
    let list: number[] = [];
    /** Downloaded frames, still compressed (about 50–100 KB each). */
    let blobs: (Blob | null)[] = [];
    /** Decoded frames around the picture on screen, ready to draw without any work. */
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    /** Frame the sharp layer shows or is fetching, -1 while the picture moves. */
    let sharpFor = -1;
    let restSince = 0;
    /** Frame on the canvas now, so the same picture is never drawn twice. */
    let drawn = -1;
    let frameW = 0;
    let frameH = 0;
    /** How many decoded frames to keep. */
    let keep = 9;
    let wantW = 0;
    let generation = 0;
    let started = false;
    let target = 0;
    /** The picture: position in frames, and its speed in frames per second. */
    let pos = 0;
    let speed = 0;
    let last = 0;
    let raf = 0;
    const MAX_DECODES = 4;
    /** How quickly the picture catches up with the scroll (higher is tighter). */
    const SPRING = 15;
    const lastIndex = () => Math.max(1, list.length - 1);
    /** Whole frame the picture comes to rest on. */
    const goal = () => {
      const every = saveData ? 1 : (set.hd?.every ?? 1);
      return Math.min(lastIndex(), Math.round((target * lastIndex()) / every) * every);
    };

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
        drawn = -1;
      }
    }

    function paint(bm: ImageBitmap, on = ctx!) {
      const cw = on.canvas.width;
      const ch = on.canvas.height;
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
      on.fillStyle = "#040d1d";
      on.fillRect(0, 0, cw, ch);
      on.drawImage(bm, (cw - w) / 2, (ch - h) / 2, w, h);
    }

    /** Draw the decoded frame closest to the current position. Never decodes here, so it never blocks. */
    function draw() {
      let best = -1;
      for (const i of bitmaps.keys()) if (best < 0 || Math.abs(i - pos) < Math.abs(best - pos)) best = i;
      // a frame that arrives late must not pull a moving picture backwards
      if (best < 0 || (drawn >= 0 && (best - drawn) * speed < 0 && bitmaps.has(drawn))) return;
      if (best === drawn) return;
      paint(bitmaps.get(best)!);
      drawn = best;
      section!.dataset.seqReady = "true";
    }

    function decode(i: number) {
      const gen = generation;
      decoding.add(i);
      // decoded off the main thread, unlike drawing an <img> that is not decoded yet
      createImageBitmap(blobs[i]!).then(
        (bm) => {
          if (disposed || gen !== generation) return bm.close();
          decoding.delete(i);
          if (bm.width !== frameW || bm.height !== frameH) {
            frameW = bm.width;
            frameH = bm.height;
            // about 110 MB of decoded frames on computers, 85 MB on phones (more stalls the GPU)
            keep = Math.min(20, Math.max(8, Math.floor((set === mobile ? 8.5e7 : 1.1e8) / (frameW * frameH * 4))));
            size();
          }
          bitmaps.set(i, bm);
          schedule();
        },
        () => {
          if (gen !== generation) return;
          decoding.delete(i);
          blobs[i] = null;
          pump();
        },
      );
    }

    /** Frames worth having now, most urgent first: from the picture on screen towards where it is going. */
    function wanted() {
      const end = goal();
      const dir = end === Math.round(pos) ? (speed < 0 ? -1 : 1) : end > pos ? 1 : -1;
      const from = dir > 0 ? Math.floor(pos) : Math.ceil(pos);
      const room = keep - 2;
      // a fast scroll covers more frames than can be unpacked in time: take evenly spaced ones
      const stride = Math.max(1, Math.ceil(Math.abs(end - from) / room), Math.ceil(Math.abs(speed) / 90));
      const out = new Set<number>();
      const add = (i: number) => {
        if (i >= 0 && i < list.length && out.size < keep) out.add(i);
      };
      const first = dir > 0 ? Math.floor(from / stride) * stride : Math.ceil(from / stride) * stride;
      for (let i = first; dir > 0 ? i < end : i > end; i += dir * stride) add(i);
      add(end);
      for (let d = 1; out.size < room && d <= room; d++) add(end + dir * d);
      for (let d = 1; out.size < keep && d <= keep; d++) add(from - dir * d);
      return out;
    }

    /** Keep the wanted frames decoded, and free the ones furthest from the picture. */
    function pump() {
      if (!list.length || disposed) return;
      const want = wanted();
      let near = false;
      for (const i of want) {
        if (bitmaps.has(i) || decoding.has(i)) near = true;
        else if (blobs[i] && decoding.size < MAX_DECODES) {
          decode(i);
          near = true;
        }
      }
      // nothing downloaded near here yet: decode the closest frame there is
      if (!near && !decoding.size) {
        const c = goal();
        for (let d = 1; d < list.length; d++) {
          const i = blobs[c - d] ? c - d : blobs[c + d] ? c + d : -1;
          if (i >= 0) {
            if (!bitmaps.has(i)) decode(i);
            break;
          }
        }
      }
      if (bitmaps.size > keep) {
        const spare = [...bitmaps.keys()].filter((i) => !want.has(i)).sort((x, y) => Math.abs(y - pos) - Math.abs(x - pos));
        for (const i of spare.slice(0, bitmaps.size - keep)) {
          bitmaps.get(i)!.close();
          bitmaps.delete(i);
        }
      }
    }

    function dropSharp() {
      if (sharpFor < 0) return;
      sharpFor = -1;
      top!.style.transition = "none";
      top!.style.opacity = "0";
    }

    /** The picture rests: fetch the sharp copy of this frame and fade to it. */
    function sharpen(i: number) {
      if (!set.hd || saveData || wantW < set.hd.minWidth || sharpFor === i || !bitmaps.has(i)) return;
      dropSharp();
      sharpFor = i;
      const gen = generation;
      fetch(frameUrl(set.hd.src, list[i]))
        .then((r) => (r.ok ? r.blob() : Promise.reject()))
        .then((blob) => (sharpFor === i ? createImageBitmap(blob) : null))
        .then((bm) => {
          if (!bm) return;
          const layer = !disposed && gen === generation && sharpFor === i ? top!.getContext("2d", { alpha: false }) : null;
          if (layer) {
            const k = Math.min(wantW / canvas!.clientWidth, bm.width / canvas!.clientWidth);
            top!.width = Math.round(canvas!.clientWidth * k);
            top!.height = Math.round(canvas!.clientHeight * k);
            paint(bm, layer);
            top!.style.transition = "opacity 180ms ease-out";
            top!.style.opacity = "1";
          }
          bm.close();
        })
        .catch(() => {});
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

    function tick(now: number) {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      const end = goal();
      if (reduce) {
        pos = end;
        speed = 0;
      } else {
        // critically damped spring, solved exactly: the same glide at 60 and 144 Hz, no overshoot
        const x = pos - end;
        const k = (speed + SPRING * x) * dt;
        const e = Math.exp(-SPRING * dt);
        pos = end + (x + k) * e;
        speed = (speed - SPRING * k) * e;
        if (Math.abs(pos - end) < 0.02 && Math.abs(speed) < 0.5) {
          pos = end;
          speed = 0;
        }
      }
      const moving = pos !== end;
      if (moving) {
        restSince = now;
        dropSharp();
      }
      pump();
      draw();
      paintOverlays(pos / lastIndex());
      const hd = set.hd && !saveData && wantW >= set.hd.minWidth;
      if (!moving && hd && now - restSince > 90) sharpen(end);
      const waiting = Boolean(hd) && !moving && sharpFor !== end && bitmaps.has(end);
      if (moving || waiting) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    function schedule() {
      readScroll();
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function load() {
      const gen = ++generation;
      const at = pos / lastIndex();
      set = mq?.matches && mobile ? mobile : desktop;
      list = frameList(set, saveData);
      blobs = new Array(list.length).fill(null);
      pos = at * lastIndex();
      // the picture on the canvas stays there until a new one is ready
      for (const bm of bitmaps.values()) bm.close();
      bitmaps.clear();
      drawn = -1;
      dropSharp();
      decoding.clear();
      const { order: queue, first } = loadOrder(list.length, set === mobile ? 10 : 20);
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
          fetch(frameUrl(set.src, list[i]), { priority })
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
    readScroll();
    if (preload) {
      started = true;
      size();
      load();
    }

    const ro = new ResizeObserver(() => {
      size();
      dropSharp();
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
    pos = target * lastIndex();
    paintOverlays(target);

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
    };
  }, [desktop, mobile, mobileQuery, fit, preload]);

  const viewport = (
    <div className={viewportClassName}>
      {poster ? <div className="absolute inset-0 transition-opacity duration-700 group-data-[seq-ready=true]/seq:opacity-0">{poster}</div> : null}
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 group-data-[seq-ready=true]/seq:opacity-100" />
      <canvas ref={sharpRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full opacity-0" />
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
