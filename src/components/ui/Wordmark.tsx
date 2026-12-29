import type { CSSProperties } from "react";

/**
 * The SHABAKA wordmark as in the logo: wide letters with the three A's drawn
 * as open chevrons (no crossbar), finished in brushed silver.
 */
function Chevron() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="inline-block h-[0.74em] w-[1em] shrink-0 overflow-visible">
      <path d="M50 0 L100 100 L80 100 L50 37 L20 100 L0 100 Z" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      dir="ltr"
      className={`relative inline-flex items-baseline font-brand leading-none whitespace-nowrap text-[#e9eef5] [filter:drop-shadow(0_1px_0_rgb(0_0_0/0.45))_drop-shadow(0_0_14px_rgb(194_205_219/0.18))] ${className}`}
      style={style}
    >
      <span className="sr-only">Shabaka</span>
      <span aria-hidden="true" className="inline-flex items-baseline gap-[0.12em] [paint-order:stroke_fill] [-webkit-text-stroke:0.045em_#e9eef5]">
        <span>S</span>
        <span>H</span>
        <Chevron />
        <span>B</span>
        <Chevron />
        <span>K</span>
        <Chevron />
      </span>
    </span>
  );
}
