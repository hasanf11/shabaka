# Shabaka website

The official website of **Shabaka**, a web design and development studio: websites, e-commerce stores, mobile apps and Odoo implementation.

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack) and React 19
- TypeScript, Tailwind CSS 4, Motion
- Components adapted from [React Bits](https://reactbits.dev) (WebThreads, SpotlightCard, ShinyText, CountUp, Magnet, GlareHover, GradientText). See `src/components/reactbits/LICENSE.md`.
- Self-hosted fonts: Sora (headings), Inter (text), Michroma (wordmark), Readex Pro (Arabic)

## Features

- English and Arabic (`/en`, `/ar`) with full right-to-left layout. Visitors are redirected by browser language, and their choice is remembered.
- Pages: home, services, 4 service pages, work, 5 case studies, about, FAQ, contact, privacy, terms, 404.
- Scroll-driven 3D: on the home page a Blender-rendered scene (a laptop opens, the website peels off into 3D layers and flows into a phone) plays frame by frame as visitors scroll, and the MWM Interior case study replays that site's real 3D room journey. Frames load progressively, phones get their own lighter portrait frames. See `scripts/scroll3d/README.md` to re-render.
- Interactive admin dashboard demo (sales by period, products with Excel import, orders with Excel export, customers, mailing list).
- Contact form with validation that sends the message on WhatsApp or by email (no server or database needed).
- SEO: per-page titles and descriptions, canonical and hreflang links, Open Graph and Twitter cards, sitemap with language alternates, robots.txt, web manifest, JSON-LD (Organization, WebSite, Service, FAQPage, BreadcrumbList, CreativeWork, ContactPage).
- Security: strict Content Security Policy, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP, no `X-Powered-By`, `/.well-known/security.txt`. No third-party scripts or trackers.

## Run locally

```bash
npm install
npm run dev
```

## Production

```bash
npm run build
npm start
```

Set the public URL of the site so canonical links, sitemap and social previews point to the right domain:

```
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## Editing content

All texts live in `src/content/en.ts` and `src/content/ar.ts` (same structure, typed by `src/content/types.ts`).
Contact details (phone, email, Instagram) are in `src/lib/site.ts`.
If you add a service or project, also add its slug to `src/lib/routes.ts` (the build fails if they do not match).
