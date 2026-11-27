import type { JSX } from "react";
import type { MockupKind } from "@/content/types";

/**
 * Illustrative previews of client projects, drawn in HTML/CSS so they stay
 * sharp at any size. Every size inside is in `em`, and the root font size is
 * tied to the frame width (container query units), so the whole page scales.
 */

const garments = {
  tee: "M30 15 L42 10 Q50 18 58 10 L70 15 L88 30 L78 42 L70 36 L70 90 L30 90 L30 36 L22 42 L12 30 Z",
  jacket: "M32 12 L44 8 L50 20 L56 8 L68 12 L84 24 L90 70 L78 72 L72 40 L72 92 L28 92 L28 40 L22 72 L10 70 L16 24 Z",
  pants: "M30 8 L70 8 L74 92 L56 92 L50 38 L44 92 L26 92 Z",
  hoodie: "M38 14 Q50 0 62 14 L72 16 L88 30 L80 74 L70 72 L70 92 L30 92 L30 72 L20 74 L12 30 L28 16 Z",
};

function Garment({ d, fill }: { d: string; fill: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-[70%] w-[70%]" aria-hidden="true">
      <path d={d} fill={fill} />
    </svg>
  );
}

function FashionPage() {
  const products = [
    { d: garments.tee, bg: "#e9e5de", fill: "#1c1c1c", name: "Essential Tee", price: "$28" },
    { d: garments.hoodie, bg: "#dcd6cc", fill: "#5b5246", name: "Classic Hoodie", price: "$54" },
    { d: garments.pants, bg: "#e6e2da", fill: "#2f3a4a", name: "Relaxed Denim", price: "$62" },
    { d: garments.jacket, bg: "#d9d3c8", fill: "#8a7a64", name: "Overshirt", price: "$70" },
  ];
  return (
    <div className="h-full bg-[#f4f2ee] text-[#151515]">
      <div className="flex items-center justify-between border-b border-black/10 px-[2.2em] py-[1.1em] text-[0.8em]">
        <div className="flex gap-[1.6em] opacity-70">
          <span>New</span>
          <span>Men</span>
          <span>Women</span>
        </div>
        <span className="text-[1.5em] font-semibold tracking-[0.35em]">SMYL</span>
        <div className="flex gap-[1.6em] opacity-70">
          <span>Search</span>
          <span>Bag (2)</span>
        </div>
      </div>
      <div className="box-content grid h-[16.5em] grid-cols-5 gap-[1.2em] px-[2.2em] pt-[1.6em]">
        <div className="col-span-3 flex min-h-0 flex-col justify-end rounded-[0.6em] bg-[linear-gradient(135deg,#d8d1c5,#b9ae9c)] p-[1.6em]">
          <span className="text-[0.7em] tracking-[0.3em] opacity-70">AUTUMN / WINTER</span>
          <span className="mt-[0.3em] text-[2.4em] leading-none font-semibold tracking-tight">New Season</span>
          <span className="mt-[0.9em] w-fit rounded-full bg-[#151515] px-[1.2em] py-[0.5em] text-[0.7em] text-white">Shop now</span>
        </div>
        <div className="col-span-2 grid min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-[1.2em]">
          <div className="flex min-h-0 items-center justify-center overflow-hidden rounded-[0.6em] bg-[#e4dfd6]">
            <Garment d={garments.jacket} fill="#3b3a36" />
          </div>
          <div className="flex min-h-0 items-center justify-center overflow-hidden rounded-[0.6em] bg-[#cfc7ba]">
            <Garment d={garments.hoodie} fill="#f4f2ee" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-[1.2em] px-[2.2em] pt-[1.6em]">
        {products.map((p) => (
          <div key={p.name}>
            <div className="flex aspect-[5/4] items-center justify-center rounded-[0.5em]" style={{ background: p.bg }}>
              <Garment d={p.d} fill={p.fill} />
            </div>
            <div className="mt-[0.6em] flex justify-between text-[0.72em]">
              <span>{p.name}</span>
              <span className="opacity-60">{p.price}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Jar({ body, lid, label }: { body: string; lid: string; label: string }) {
  return (
    <svg viewBox="0 0 60 80" className="h-[72%]" aria-hidden="true">
      <rect x="14" y="6" width="32" height="10" rx="3" fill={lid} />
      <rect x="8" y="16" width="44" height="58" rx="10" fill={body} />
      <rect x="14" y="34" width="32" height="20" rx="3" fill={label} />
    </svg>
  );
}

function OrganicPage() {
  const products = [
    { body: "#c98a2e", lid: "#2f4a32", label: "#f6f1e6", name: "Raw Honey", price: "$14" },
    { body: "#7d9a55", lid: "#2f4a32", label: "#f6f1e6", name: "Olive Oil", price: "$18" },
    { body: "#e9dcc2", lid: "#8a5a2b", label: "#2f4a32", name: "Shea Butter", price: "$12" },
    { body: "#a5643a", lid: "#2f4a32", label: "#f6f1e6", name: "Date Syrup", price: "$9" },
  ];
  return (
    <div className="h-full bg-[#f6f1e6] text-[#243826]">
      <div className="flex items-center justify-between px-[2.2em] py-[1.1em] text-[0.8em]">
        <span className="flex items-center gap-[0.5em] text-[1.25em] font-semibold">
          <svg viewBox="0 0 24 24" className="size-[1.2em]" aria-hidden="true">
            <path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15Z" fill="#5f8a4a" />
          </svg>
          Jadeer Organics
        </span>
        <div className="flex gap-[1.6em] opacity-70">
          <span>Shop</span>
          <span>About</span>
          <span>Cart</span>
        </div>
      </div>
      <div className="mx-[2.2em] grid grid-cols-2 items-center gap-[1em] rounded-[1em] bg-[#e7dfcc] px-[2em] py-[1.6em]">
        <div>
          <span className="text-[0.7em] tracking-[0.25em] text-[#5f8a4a] uppercase">100% Natural</span>
          <p className="mt-[0.4em] text-[2.1em] leading-[1.05] font-semibold">Pure goodness from nature</p>
          <span className="mt-[1em] inline-block rounded-full bg-[#2f4a32] px-[1.2em] py-[0.5em] text-[0.7em] text-[#f6f1e6]">Shop organic</span>
        </div>
        <div className="flex h-[9em] items-end justify-center gap-[0.6em]">
          <Jar body="#c98a2e" lid="#2f4a32" label="#f6f1e6" />
          <Jar body="#7d9a55" lid="#2f4a32" label="#f6f1e6" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-[1.2em] px-[2.2em] pt-[1.6em]">
        {products.map((p) => (
          <div key={p.name} className="rounded-[0.8em] bg-white/70 p-[0.7em]">
            <div className="flex aspect-square items-center justify-center rounded-[0.6em] bg-[#efe8d8]">
              <Jar body={p.body} lid={p.lid} label={p.label} />
            </div>
            <div className="mt-[0.6em] text-[0.72em] font-medium">{p.name}</div>
            <div className="mt-[0.3em] flex items-center justify-between text-[0.72em]">
              <span className="opacity-60">{p.price}</span>
              <span className="rounded-full bg-[#2f4a32] px-[0.7em] py-[0.15em] text-[#f6f1e6]">+</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CoachPage() {
  const posts = [
    { tag: "Training", title: "5 rules for real strength", tone: "#2a2a2a" },
    { tag: "Nutrition", title: "Eat to perform, not to diet", tone: "#3a2f22" },
    { tag: "Mindset", title: "Consistency beats motivation", tone: "#222b33" },
  ];
  return (
    <div className="h-full bg-[#101012] text-white">
      <div className="flex items-center justify-between px-[2.2em] py-[1.1em] text-[0.8em]">
        <span className="text-[1.3em] font-black tracking-tight">
          GG<span className="text-[#f5a524]">.</span>GROUP
        </span>
        <div className="flex gap-[1.6em] opacity-70">
          <span>Programs</span>
          <span>Blog</span>
          <span>Contact</span>
        </div>
      </div>
      <div className="relative mx-[2.2em] overflow-hidden rounded-[0.8em] bg-[linear-gradient(120deg,#1c1c20,#2a2420)] px-[2em] py-[2em]">
        <div className="absolute -end-[2em] -top-[2em] size-[12em] rounded-full bg-[#f5a524]/25 blur-[2em]" />
        <span className="text-[0.7em] tracking-[0.25em] text-[#f5a524] uppercase">Coach and trainer</span>
        <p className="mt-[0.4em] max-w-[70%] text-[2.4em] leading-[1] font-black uppercase">Train smarter. Live stronger.</p>
        <div className="mt-[1.1em] flex gap-[0.6em] text-[0.7em]">
          <span className="rounded-full bg-[#f5a524] px-[1.2em] py-[0.5em] font-semibold text-black">Start now</span>
          <span className="rounded-full border border-white/25 px-[1.2em] py-[0.5em]">Read the blog</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-[1.2em] px-[2.2em] pt-[1.6em]">
        {posts.map((post) => (
          <div key={post.title} className="overflow-hidden rounded-[0.7em] border border-white/10">
            <div className="flex aspect-[16/10] items-center justify-center" style={{ background: post.tone }}>
              <svg viewBox="0 0 64 24" className="w-[45%] opacity-70" aria-hidden="true">
                <rect x="0" y="8" width="6" height="8" rx="1" fill="#f5a524" />
                <rect x="6" y="4" width="6" height="16" rx="1.5" fill="#f5a524" />
                <rect x="12" y="10.5" width="40" height="3" fill="#d4d4d8" />
                <rect x="52" y="4" width="6" height="16" rx="1.5" fill="#f5a524" />
                <rect x="58" y="8" width="6" height="8" rx="1" fill="#f5a524" />
              </svg>
            </div>
            <div className="p-[0.8em]">
              <span className="text-[0.6em] tracking-[0.2em] text-[#f5a524] uppercase">{post.tag}</span>
              <p className="mt-[0.3em] text-[0.8em] leading-snug font-semibold">{post.title}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const pages: Record<MockupKind, () => JSX.Element> = {
  fashion: FashionPage,
  organic: OrganicPage,
  coach: CoachPage,
};

export function BrowserMockup({ kind, host, className = "" }: { kind: MockupKind; host: string; className?: string }) {
  const Page = pages[kind];
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className={`@container overflow-hidden rounded-[14px] border border-brand-200/15 bg-ink-850 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7),0_0_0_1px_rgb(150_214_255/0.05)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-white/5 bg-ink-800/90 px-3 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="size-2.5 rounded-full bg-[#28c840]/80" />
        </div>
        <div className="mx-auto flex h-6 max-w-[60%] flex-1 items-center justify-center gap-1.5 truncate rounded-md bg-ink-950/60 px-3 text-[11px] text-silver-300">
          <svg viewBox="0 0 24 24" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <span className="truncate">{host}</span>
        </div>
        <span className="w-10" />
      </div>
      <div className="aspect-[16/10] overflow-hidden text-[1.55cqw]">
        <Page />
      </div>
    </div>
  );
}
