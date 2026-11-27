const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "PostgreSQL",
  "React Native",
  "Odoo",
  "Vercel",
  "Figma",
  "Motion",
  "Cloudflare",
];

export function TechMarquee({ title }: { title: string }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-[var(--marquee-gap)]">
      {stack.map((name) => (
        <li key={name} className="flex items-center gap-[var(--marquee-gap)] font-display text-lg font-medium whitespace-nowrap text-silver-300/80 sm:text-xl">
          <span>{name}</span>
          <span className="size-1.5 rotate-45 bg-brand-400/60" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={title} className="relative border-y border-brand-200/10 bg-ink-950/30 py-10">
      <p className="container-x mb-7 text-center text-sm text-silver-400">{title}</p>
      <div dir="ltr" className="mask-fade-x overflow-hidden [--marquee-gap:2.5rem]">
        <div className="flex w-max animate-marquee gap-[var(--marquee-gap)] hover:[animation-play-state:paused]">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
