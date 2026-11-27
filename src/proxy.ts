import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales, type Locale } from "@/lib/i18n";
import { PROJECT_SLUGS, SERVICE_SLUGS } from "@/lib/routes";

function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  if (saved && (locales as readonly string[]).includes(saved)) return saved as Locale;

  const header = request.headers.get("accept-language") ?? "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number.parseFloat(q) : 1 };
    })
    .filter((entry) => entry.tag && !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const base = tag.split("-")[0];
    if ((locales as readonly string[]).includes(base)) return base as Locale;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) {
    // Unknown service or project slugs go to the catch-all route, which answers with a real 404 status.
    const match = pathname.match(/^\/(en|ar)\/(services|work)\/([^/]+)\/?$/);
    if (match) {
      const known: readonly string[] = match[2] === "services" ? SERVICE_SLUGS : PROJECT_SLUGS;
      if (!known.includes(match[3])) {
        const url = request.nextUrl.clone();
        url.pathname = `/${match[1]}/not-found/${match[2]}/${match[3]}`;
        return NextResponse.rewrite(url);
      }
    }
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: [
    // Everything except Next internals, metadata files and files with an extension.
    "/((?!_next|api|robots.txt|sitemap.xml|manifest.webmanifest|favicon.ico|icon|apple-icon|\\.well-known|brand|.*\\..*).*)",
  ],
};
