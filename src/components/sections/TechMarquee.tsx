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
  return (
    <section aria-label={title} className="relative border-y border-brand-200/10 bg-ink-950/30 py-10">
      <p className="container-x mb-7 text-center text-sm text-silver-400">{title}</p>
      <ul dir="ltr" className="container-x flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        {stack.map((name) => (
          <li key={name} className="font-display text-base font-medium whitespace-nowrap text-silver-400 sm:text-lg">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
