import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shabaka | Websites, Online Stores and Apps",
    short_name: site.name,
    description: "Modern websites, e-commerce stores, mobile apps and Odoo implementation.",
    start_url: "/",
    display: "standalone",
    background_color: "#071630",
    theme_color: site.themeColor,
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
