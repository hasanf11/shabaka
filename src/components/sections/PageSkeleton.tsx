/** Lightweight placeholder shown for a moment while a page's content streams in. */
export function PageSkeleton() {
  return (
    <section aria-busy="true" className="relative isolate overflow-hidden pt-[var(--header-h)]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 grid-bg opacity-60 mask-fade-b" />
      <div aria-hidden="true" className="absolute -top-40 left-1/2 -z-10 h-[30rem] w-[56rem] max-w-[150vw] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[110px]" />
      <div className="container-x animate-pulse pt-10 pb-20 sm:pt-14">
        <div className="h-4 w-48 rounded-full bg-ink-700/70" />
        <div className="mt-12 h-7 w-40 rounded-full bg-ink-700/60" />
        <div className="mt-6 h-12 w-full max-w-2xl rounded-2xl bg-ink-700/70 sm:h-16" />
        <div className="mt-4 h-12 w-3/4 max-w-xl rounded-2xl bg-ink-700/50 sm:h-16" />
        <div className="mt-8 h-4 w-full max-w-xl rounded-full bg-ink-700/50" />
        <div className="mt-3 h-4 w-5/6 max-w-lg rounded-full bg-ink-700/40" />
        <div className="mt-14 aspect-[16/10] w-full rounded-[24px] border border-brand-200/10 bg-ink-850/60" />
      </div>
    </section>
  );
}
