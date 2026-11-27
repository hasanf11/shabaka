"use client";

import { useEffect, useState } from "react";
import WebThreads from "@/components/reactbits/WebThreads";

/** React Bits WebThreads background, tuned to the Shabaka logo colors. */
export function HeroThreads({ className = "", intensity = 1 }: { className?: string; intensity?: number }) {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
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
        dpr={mobile ? 1.25 : 1.75}
      />
    </div>
  );
}
