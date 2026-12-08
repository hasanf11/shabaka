import { ArrowLeft, ArrowRight } from "lucide-react";
import { lang } from "next/root-params";
import { LinkButton } from "@/components/ui/Button";
import { getDictionary } from "@/content";
import { defaultLocale, isLocale, localePath } from "@/lib/i18n";

export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : defaultLocale;
  const dict = getDictionary(locale);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <section className="relative flex min-h-[80dvh] items-center overflow-hidden pt-[var(--header-h)]">
      <div aria-hidden="true" className="absolute inset-0 grid-bg mask-radial opacity-60" />
      <div className="container-x relative flex flex-col items-center py-24 text-center">
        <p className="font-brand text-7xl text-silver-200 sm:text-9xl" dir="ltr">404</p>
        <h1 className="mt-6 font-display text-3xl font-medium text-white sm:text-4xl">{dict.notFound.title}</h1>
        <p className="mt-4 max-w-md text-silver-300">{dict.notFound.text}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <LinkButton href={localePath(locale)} size="lg">
            {dict.notFound.home}
            <Arrow className="size-4" aria-hidden="true" />
          </LinkButton>
          <LinkButton href={localePath(locale, "/contact")} size="lg" variant="secondary">
            {dict.notFound.contact}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
