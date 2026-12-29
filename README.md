# Shabaka website

The official website of **Shabaka**, a web design and development studio: websites, e-commerce stores, mobile apps and Odoo implementation.

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack) and React 19
- TypeScript, Tailwind CSS 4, Motion
- Components adapted from [React Bits](https://reactbits.dev) (WebThreads, SpotlightCard, ShinyText, Magnet, GlareHover, GradientText). See `src/components/reactbits/LICENSE.md`.
- Self-hosted fonts: Sora (headings), Inter (text), Michroma (wordmark), Readex Pro (Arabic)

## Features

- English and Arabic (`/en`, `/ar`) with full right-to-left layout. Visitors are redirected by browser language, and their choice is remembered.
- Pages: home, services, 4 service pages, work, 6 projects, free audit, consultation, about, FAQ, contact, privacy, terms, 404.
- Portfolio in two groups: client projects (real clients, with case studies) and creative concepts (our own demos, labelled as such).
- Scroll-driven 3D: on the home page a Blender-rendered scene (a laptop opens, the website peels off into 3D layers and flows into a phone) plays frame by frame as visitors scroll, and the KEM Engineering and MWM Interior case studies replay those sites' real 3D journeys. The loading screen opens after a first coarse set of frames (never later than about 3 seconds) and the rest load in the background. Phones get their own lighter portrait frames. See `scripts/scroll3d/README.md` to re-render.
- Interactive admin dashboard demo (sales by period, products with Excel import, orders with Excel export, customers, mailing list).
- Three forms (contact, consultation booking, free audit) that email the business inbox through `/api/contact`, with WhatsApp as the fallback. No database.
- Analytics (Google Analytics 4), loaded only after the visitor accepts. No personal details are sent.
- SEO: per-page titles and descriptions, canonical and hreflang links, Open Graph and Twitter cards, sitemap with language alternates, robots.txt, web manifest, JSON-LD (Organization, WebSite, Service, FAQPage, BreadcrumbList, CreativeWork, ContactPage).
- Security: strict Content Security Policy, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP, no `X-Powered-By`, `/.well-known/security.txt`. The only third-party script is Google Analytics, when it is set up and accepted.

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

Environment variables (`NEXT_PUBLIC_*` ones are read at build time, so rebuild after changing them):

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL, for canonical links, the sitemap and social previews |
| `RESEND_API_KEY` | Emailing the forms. Without it, visitors are offered WhatsApp instead |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Optional: other addresses for those emails |
| `NEXT_PUBLIC_GA_ID` | Google Analytics Measurement ID (`G-...`). Without it, there is no analytics and no cookie banner |
| `GOOGLE_SITE_VERIFICATION` | Optional: Google Search Console verification code |

Analytics events: `generate_lead` (parameter `form`: `contact`, `booking` or `audit`; `method`: `form` or `whatsapp`), `whatsapp_click`, `phone_click`, `email_click`, `project_visit`. Mark `generate_lead` and `whatsapp_click` as key events in Google Analytics.

## Editing content

All texts live in `src/content/en.ts` and `src/content/ar.ts` (same structure, typed by `src/content/types.ts`).
Contact details (phone, email, Instagram) are in `src/lib/site.ts`.
If you add a service or project, also add its slug to `src/lib/routes.ts` (the build fails if they do not match).

- **Projects**: set `kind` to `client` or `concept`. Leave `url` out and set `status` while a site is not live yet.
- **Testimonials and founders**: fill `testimonials.items` and `founders.items` in both languages. Each section appears once it has an item. Use only real, approved quotes and confirmed experience.
