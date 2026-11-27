export const site = {
  name: "Shabaka",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://shabaka.vercel.app").replace(/\/$/, ""),
  phoneDisplay: "+961 81 604 737",
  phoneE164: "+96181604737",
  whatsapp: "96181604737",
  email: "shabaka.lb@gmail.com",
  instagram: "https://www.instagram.com/shabaka.lb/",
  instagramHandle: "@shabaka.lb",
  country: "LB",
  themeColor: "#081830",
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mailtoLink(subject?: string, body?: string) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${site.email}${query ? `?${query}` : ""}`;
}
