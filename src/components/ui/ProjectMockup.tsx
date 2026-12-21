import Image from "next/image";

/** Real screenshots of client websites, shown inside a browser frame and a phone frame. */

type Shot = { slug: string; name: string };

export function BrowserBar({ host }: { host: string }) {
  return (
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
  );
}

const frame =
  "overflow-hidden rounded-[14px] border border-brand-200/15 bg-ink-850 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7),0_0_0_1px_rgb(150_214_255/0.05)]";

/** Browser frame with the homepage screenshot (first screen). */
export function BrowserMockup({ slug, name, host, className = "", priority = false }: Shot & { host: string; className?: string; priority?: boolean }) {
  return (
    <div dir="ltr" className={`${frame} ${className}`}>
      <BrowserBar host={host} />
      <div className="relative aspect-[16/10] bg-white">
        <Image
          src={`/work/${slug}/desktop.webp`}
          alt={`${name} website homepage`}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 720px, 100vw"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

/** Browser frame showing the long page; it scrolls down slowly on hover or focus. */
export function ScrollingBrowser({ slug, name, host, className = "" }: Shot & { host: string; className?: string }) {
  return (
    <div dir="ltr" className={`${frame} group/scroll ${className}`} tabIndex={0}>
      <BrowserBar host={host} />
      <div className="@container relative aspect-[16/10] overflow-hidden bg-white">
        <Image
          src={`/work/${slug}/page.webp`}
          alt={`${name} website, full page`}
          width={1200}
          height={3200}
          sizes="(min-width: 1280px) 1200px, 100vw"
          className="absolute inset-x-0 top-0 h-auto w-full translate-y-0 transition-transform duration-[9s] ease-in-out group-hover/scroll:translate-y-[calc(-100%+62.5cqw)] group-focus/scroll:translate-y-[calc(-100%+62.5cqw)] motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}

/** Phone frame with the mobile screenshot. */
export function PhoneShot({ slug, name, className = "" }: Shot & { className?: string }) {
  return (
    <div
      dir="ltr"
      className={`relative aspect-[9/19.5] rounded-[2.4rem] border border-brand-200/20 bg-ink-950 p-[3.2%] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.85),inset_0_0_0_1px_rgb(255_255_255/0.05)] ${className}`}
    >
      <div className="relative h-full overflow-hidden rounded-[2rem] bg-white">
        <Image src={`/work/${slug}/mobile.webp`} alt={`${name} website on a phone`} fill sizes="320px" className="object-cover object-top" />
        <div aria-hidden="true" className="absolute top-[1.4%] left-1/2 h-[3%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}
