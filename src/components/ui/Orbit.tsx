import Image from "next/image";
import type { ReactNode } from "react";

/**
 * The SHABAKA orbit: the glowing globe with its dashed ring and the light that
 * circles it. Used in the hero and on the 3D loading screen.
 */
export function Orbit({
  sizes,
  priority = false,
  orbitClassName = "animate-spin-slow [animation-direction:reverse] [animation-duration:26s]",
  className = "",
  children,
}: {
  sizes: string;
  priority?: boolean;
  /** Animation of the circling light. */
  orbitClassName?: string;
  className?: string;
  /** Drawn over the orbit, in the same square box. */
  children?: ReactNode;
}) {
  return (
    <div className={`relative aspect-square w-full ${className}`}>
      {/* glow */}
      <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-brand-500/30 blur-[70px]" />
      {/* orbit rings */}
      <div aria-hidden="true" className="absolute inset-[2%] animate-spin-slow rounded-full border border-dashed border-brand-300/20" />
      <div aria-hidden="true" className="absolute inset-[-6%] rounded-full border border-brand-200/[0.07]" />
      <div aria-hidden="true" className={`absolute inset-[2%] ${orbitClassName}`}>
        <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-glow shadow-[0_0_18px_4px_rgb(72_227_250/0.7)]" />
      </div>
      <div className="absolute inset-[6%] animate-float">
        <Image
          src="/brand/globe.webp"
          alt=""
          fill
          priority={priority}
          sizes={sizes}
          className="object-contain mix-blend-screen [mask-image:radial-gradient(closest-side,#000_82%,transparent)]"
        />
      </div>
      {children}
    </div>
  );
}
