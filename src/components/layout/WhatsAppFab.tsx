"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/site";

export function WhatsAppFab({ label, message }: { label: string; message: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          initial={{ opacity: 0, scale: 0.6, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 16 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className="fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex size-14 items-center justify-center rounded-full bg-[linear-gradient(180deg,#2fa9f5,#1270bb)] text-white shadow-[0_0_0_1px_rgb(150_214_255/0.4)_inset,0_12px_30px_-6px_rgb(26_143_224/0.8)] sm:end-6 sm:bottom-6"
        >
          <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-full border border-brand-300/60" />
          <WhatsAppIcon size={26} />
        </motion.a>
      ) : null}
    </AnimatePresence>
  );
}
