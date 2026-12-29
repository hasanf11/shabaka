"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { Dictionary } from "@/content/types";
import { GA_ID, track } from "@/lib/analytics";

const KEY = "shabaka-consent";
const EVENT = "shabaka-consent-change";
type Choice = "granted" | "denied" | "unset";

/** Used when the browser blocks storage: the choice then lasts for this visit. */
let memory: Choice = "unset";

function readChoice(): Choice {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "granted" || saved === "denied" ? saved : memory;
  } catch {
    return memory;
  }
}

function saveChoice(choice: Choice) {
  memory = choice;
  try {
    if (choice === "unset") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    /* kept in memory */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Asks for consent, then loads Google Analytics and reports clicks on contact links. */
export function Analytics({ t, privacyHref }: { t: Dictionary["consent"]; privacyHref: string }) {
  const choice = useSyncExternalStore<Choice | "server">(subscribe, readChoice, () => "server");

  useEffect(() => {
    if (!GA_ID) return;
    // the switch Google Analytics itself checks before sending anything
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = choice !== "granted";
  }, [choice]);

  useEffect(() => {
    if (!GA_ID || choice !== "granted") return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href") ?? "";
      const page = window.location.pathname;
      if (href.startsWith("https://wa.me/")) track("whatsapp_click", { page });
      else if (href.startsWith("tel:")) track("phone_click", { page });
      else if (href.startsWith("mailto:")) track("email_click", { page });
      else if (link?.hasAttribute("data-project")) track("project_visit", { page, project: link.getAttribute("data-project")! });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [choice]);

  if (!GA_ID || choice === "server" || choice === "denied") return null;

  if (choice === "granted") {
    return (
      <>
        <Script id="ga-init" strategy="lazyOnload">
          {`window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)},{allow_google_signals:false,allow_ad_personalization_signals:false});`}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="lazyOnload" />
      </>
    );
  }

  return (
    <section
      aria-label={t.label}
      className="fixed start-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 w-[min(22rem,calc(100vw-6.5rem))] rounded-2xl border border-brand-200/15 bg-ink-850/95 p-4 text-sm text-silver-200 shadow-2xl backdrop-blur sm:start-6 sm:bottom-6 sm:p-5"
    >
      <p className="leading-relaxed">
        {t.text}{" "}
        <Link href={privacyHref} className="text-brand-300 underline underline-offset-2 hover:text-white">
          {t.more}
        </Link>
      </p>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => saveChoice("granted")} className={buttonClass("secondary", "md", "flex-1 px-3!")}>
          {t.accept}
        </button>
        <button type="button" onClick={() => saveChoice("denied")} className={buttonClass("secondary", "md", "flex-1 px-3!")}>
          {t.decline}
        </button>
      </div>
    </section>
  );
}

/** Footer link that asks the question again. */
export function CookieSettings({ label }: { label: string }) {
  if (!GA_ID) return null;
  return (
    <button type="button" onClick={() => saveChoice("unset")} className="transition-colors hover:text-white">
      {label}
    </button>
  );
}
