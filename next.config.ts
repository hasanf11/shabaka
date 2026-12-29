import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
/** Google Analytics (loaded only with the visitor's consent) is allowed only when it is set up. */
const hasAnalytics = Boolean(process.env.NEXT_PUBLIC_GA_ID);
const ga = hasAnalytics ? " https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com" : "";

/**
 * Content Security Policy.
 * Fonts, images and scripts are all self-hosted, so the policy can stay tight. The one
 * exception is Google Analytics, when NEXT_PUBLIC_GA_ID is set. Next.js needs inline scripts for
 * hydration data, and dev mode needs eval for fast refresh.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${hasAnalytics ? " https://*.googletagmanager.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${ga}`,
  "font-src 'self' data:",
  `connect-src 'self'${ga}${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The SMYL store was renamed ARZ: keep old links to its case study working.
  async redirects() {
    return [
      { source: "/work/smyl", destination: "/en/work/arz", permanent: true },
      { source: "/:lang(en|ar)/work/smyl", destination: "/:lang/work/arz", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // scroll sequences live in versioned folders (shabaka-v3…): a new render gets a new folder
        source: "/scroll/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
