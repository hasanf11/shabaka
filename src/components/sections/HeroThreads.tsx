"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The WebGL threads are decoration: keep them out of the first JS bundle.
const WebThreads = dynamic(() => import("@/components/reactbits/WebThreads"), { ssr: false });

/**
 * React Bits WebThreads background, in the silver of the Shabaka logo. Phones get a still
 * picture of it: drawing it live there costs battery and smoothness for little effect.
 */
export function HeroThreads({ className = "", intensity = 1 }: { className?: string; intensity?: number }) {
  const [live, setLive] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setLive(query.matches);
    // Start after the page has loaded and the main thread is free, so the
    // shader compile never competes with the first paint and hydration.
    const start = () => {
      update();
      query.addEventListener("change", update);
    };
    let idle: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(start, { timeout: 1500 });
      else timer = setTimeout(start, 300);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) clearTimeout(timer);
      query.removeEventListener("change", update);
    };
  }, []);

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <div className="absolute inset-0 bg-[url(/threads-silver-mobile.webp)] bg-cover bg-top bg-no-repeat md:hidden" />
      {live && (
        <WebThreads
          colors={["#5f7190", "#7d8fa8", "#c8d2df", "#e4eaf2"]}
          coreColor="#f4f7fb"
          threadCount={7}
          speed={0.12}
          frequency={4}
          spread={0.2}
          taper={0.9}
          position={0.6}
          angle={-8}
          glow={0.01 * intensity}
          brightness={0.3 * intensity}
          thickness={0.75}
          opacity={0.85}
          depth={0.4}
          pulses={0.6}
          grain={0.03}
          mouseInteraction
          pulseOnClick={false}
          dpr={1.75}
        />
      )}
    </div>
  );
}
