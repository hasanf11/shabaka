"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The WebGL threads are decoration: keep them out of the first JS bundle.
const WebThreads = dynamic(() => import("@/components/reactbits/WebThreads"), { ssr: false });

/** React Bits WebThreads background, tuned to the Shabaka logo colors. */
export function HeroThreads({ className = "", intensity = 1 }: { className?: string; intensity?: number }) {
  // null until we know the screen size, so the canvas starts once with the
  // right settings instead of starting with desktop ones and restarting.
  const [mobile, setMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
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
      {mobile !== null && (
        <WebThreads
          colors={["#1270bb", "#2fa9f5", "#48e3fa", "#96d6ff"]}
          coreColor="#e8f6ff"
          threadCount={mobile ? 5 : 7}
          speed={0.12}
          frequency={4}
          spread={mobile ? 0.26 : 0.2}
          taper={0.9}
          position={mobile ? 0.78 : 0.6}
          angle={mobile ? -12 : -8}
          glow={0.01 * intensity}
          brightness={0.3 * intensity}
          thickness={0.75}
          opacity={mobile ? 0.55 : 0.85}
          depth={0.4}
          pulses={0.6}
          grain={0.03}
          mouseInteraction={!mobile}
          pulseOnClick={false}
          dpr={mobile ? 1 : 1.75}
        />
      )}
    </div>
  );
}
