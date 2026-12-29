"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";
import { localePath, otherLocale, switchLocalePath, type Locale } from "@/lib/i18n";
import { site, whatsappLink } from "@/lib/site";

export type HeaderLabels = {
  services: string;
  ecommerce: string;
  work: string;
  about: string;
  audit: string;
  contact: string;
  cta: string;
  menu: string;
  close: string;
  switchTo: string;
  switchToShort: string;
  main: string;
  home: string;
  whatsapp: string;
  instagram: string;
};

type Props = { locale: Locale; labels: HeaderLabels };

function rememberLocale(locale: Locale) {
  try {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax; secure`;
  } catch {
    /* cookies blocked: the URL still carries the language */
  }
}

function HeaderView({ locale, labels, pathname }: Props & { pathname: string | null }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const target = otherLocale(locale);
  const switchHref = pathname ? switchLocalePath(pathname, target) : localePath(target);

  const links = [
    { href: localePath(locale, "/services"), label: labels.services },
    { href: localePath(locale, "/services/ecommerce"), label: labels.ecommerce },
    { href: localePath(locale, "/work"), label: labels.work },
    { href: localePath(locale, "/about"), label: labels.about },
    { href: localePath(locale, "/free-audit"), label: labels.audit },
    { href: localePath(locale, "/contact"), label: labels.contact },
  ];

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href.endsWith("/services")) return pathname === href || (pathname.startsWith(`${href}/`) && !pathname.endsWith("/ecommerce"));
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open
            ? "border-b border-brand-200/10 bg-ink-900/75 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
          <Link
            href={localePath(locale)}
            className="relative z-10 -m-2 shrink-0 p-2 text-[17px] sm:text-[19px]"
            aria-label={`${site.name}, ${labels.home}`}
            onClick={() => setOpen(false)}
          >
            <Wordmark />
          </Link>

          <nav aria-label={labels.main} className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-brand-200/10 bg-ink-850/50 p-1 backdrop-blur">
              {links.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative block rounded-full px-4 py-2 text-sm transition-colors duration-300 ${
                        active ? "text-white" : "text-silver-300 hover:text-white"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 -z-10 rounded-full bg-brand-400/15 shadow-[inset_0_0_0_1px_rgb(194_205_219/0.25)]"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      ) : null}
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={switchHref}
              hrefLang={target}
              lang={target}
              onClick={() => rememberLocale(target)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-brand-200/15 px-3.5 text-sm font-medium text-silver-100 transition-colors hover:border-brand-200/35 hover:text-white"
              aria-label={labels.switchTo}
            >
              <span className={target === "ar" ? "font-arabic" : ""}>{labels.switchTo}</span>
            </Link>
            <Link href={localePath(locale, "/consultation")} className={buttonClass("primary", "md", "h-10 max-lg:hidden")}>
              {labels.cta}
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full border border-brand-200/15 text-white transition-colors hover:border-brand-200/35 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? labels.close : labels.menu}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={labels.main}
            className="fixed inset-x-0 top-[var(--header-h)] bottom-0 overflow-y-auto bg-ink-900/97 backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="pointer-events-none absolute inset-0 grid-bg opacity-40 mask-fade-b" />
            <nav aria-label={labels.main} className="container-x relative flex min-h-full flex-col pt-6 pb-10">
              <ul className="flex flex-col">
                {links.map((link, index) => {
                  const active = isActive(link.href);
                  return (
                    <motion.li
                      key={link.href}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * index + 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="border-b border-brand-200/10"
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between py-4 font-display text-2xl font-medium ${
                          active ? "text-brand-300" : "text-white"
                        }`}
                      >
                        {link.label}
                        <ArrowUpRight className="size-5 text-silver-400 rtl:-scale-x-100" aria-hidden="true" />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <motion.div
                className="mt-8 flex flex-col gap-3"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.5 }}
              >
                <Link href={localePath(locale, "/consultation")} onClick={() => setOpen(false)} className={buttonClass("primary", "lg", "w-full")}>
                  {labels.cta}
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md", "w-full")}>
                    <WhatsAppIcon size={18} />
                    {labels.whatsapp}
                  </a>
                  <a href={site.instagram} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md", "w-full")}>
                    <InstagramIcon size={18} />
                    {labels.instagram}
                  </a>
                </div>
                <a href={`tel:${site.phoneE164}`} dir="ltr" className="mt-2 text-center text-sm text-silver-400">
                  {site.phoneDisplay}
                </a>
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function HeaderWithPath(props: Props) {
  const pathname = usePathname();
  return <HeaderView {...props} pathname={pathname} />;
}

export function Header(props: Props) {
  return (
    <Suspense fallback={<HeaderView {...props} pathname={null} />}>
      <HeaderWithPath {...props} />
    </Suspense>
  );
}
