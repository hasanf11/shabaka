import type { IconName } from "@/components/icons";

export type Item = { title: string; text: string; icon?: IconName };
export type QA = { q: string; a: string };

export type ServiceSlug = "websites" | "ecommerce" | "mobile-apps" | "odoo";
export type ProjectSlug = "mwm-interior" | "arz" | "jadeer-organics" | "gg-group" | "chaletna";

export type Service = {
  slug: ServiceSlug;
  icon: IconName;
  name: string;
  short: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  heroTitle: string;
  heroText: string;
  tags: string[];
  features: Item[];
  deliverables: string[];
  idealFor: string[];
  faqs: QA[];
};

export type Chapter = { kicker: string; title: string; text: string };

/** A case study's scroll-driven 3D section (frames in /public/scroll). */
export type ProjectExperience = { eyebrow: string; title: string; text: string; hint: string; caption: string };

export type Project = {
  slug: ProjectSlug;
  /** Short label shown on the project card, e.g. "3D scroll experience". */
  badge?: string;
  experience?: ProjectExperience;
  name: string;
  url: string;
  host: string;
  category: string;
  type: string;
  summary: string;
  metaDescription: string;
  challenge: string;
  solution: string;
  highlights: string[];
  features: Item[];
  stack: string[];
};

export type FeatureGroup = { id: string; title: string; text: string; icon: IconName; items: Item[] };

export type LegalDoc = {
  title: string;
  metaDescription: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
};

export type DashboardText = {
  storeName: string;
  liveLabel: string;
  newOrder: string;
  tabs: { overview: string; products: string; orders: string; customers: string; mailing: string };
  periods: { week: string; month: string; year: string };
  kpis: { revenue: string; orders: string; items: string; customers: string; vsPrevious: string };
  chartTitle: string;
  bestSellers: string;
  unitsSold: string;
  lowStock: string;
  inStock: string;
  outOfStock: string;
  product: string;
  price: string;
  stock: string;
  status: string;
  importExcel: string;
  importing: string;
  imported: string;
  exportOrders: string;
  exported: string;
  order: string;
  customer: string;
  date: string;
  total: string;
  all: string;
  orderStatus: { new: string; confirmed: string; shipped: string; delivered: string; cancelled: string };
  ordersCount: string;
  spent: string;
  lastOrder: string;
  subscribers: string;
  openRate: string;
  campaigns: string;
  subscribeDemo: string;
  subscribePlaceholder: string;
  subscribeButton: string;
  subscribed: string;
  invalidEmail: string;
  demoNote: string;
  productNames: string[];
  customerNames: string[];
  months: string[];
  weekdays: string[];
  campaignNames: string[];
  currency: string;
};

export type Dictionary = {
  locale: "en" | "ar";
  meta: { title: string; template: string; description: string; keywords: string[] };
  nav: {
    home: string;
    services: string;
    ecommerce: string;
    work: string;
    about: string;
    faq: string;
    contact: string;
    cta: string;
    menu: string;
    close: string;
    switchTo: string;
    switchToShort: string;
    skip: string;
    main: string;
  };
  common: {
    startProject: string;
    seeWork: string;
    learnMore: string;
    viewCase: string;
    visitSite: string;
    whatsapp: string;
    call: string;
    email: string;
    instagram: string;
    allServices: string;
    allWork: string;
    featured: string;
    included: string;
    idealFor: string;
    whatYouGet: string;
    questions: string;
    liveSite: string;
    previewNote: string;
    home: string;
    chatNow: string;
  };
  home: {
    hero: {
      eyebrow: string;
      titleLead: string;
      titleAccent: string;
      titleTail: string;
      rotating: string[];
      subtitle: string;
      primary: string;
      secondary: string;
      points: string[];
    };
    stats: { value: number; suffix: string; label: string }[];
    scroll3d: {
      label: string;
      /** Shown on the loading screen while the frames download. */
      loading: string;
      eyebrow: string;
      title: string;
      hint: string;
      chapters: Chapter[];
      finalTitle: string;
      finalText: string;
      primary: string;
      secondary: string;
    };
    stackTitle: string;
    services: { eyebrow: string; title: string; subtitle: string };
    spotlight: { eyebrow: string; title: string; subtitle: string; bullets: string[]; cta: string };
    work: { eyebrow: string; title: string; subtitle: string };
    dashboard: { eyebrow: string; title: string; subtitle: string };
    why: { eyebrow: string; title: string; subtitle: string; items: Item[] };
    process: { eyebrow: string; title: string; subtitle: string };
    faq: { eyebrow: string; title: string; more: string };
    cta: { title: string; text: string; primary: string; secondary: string };
  };
  servicesPage: { metaTitle: string; metaDescription: string; eyebrow: string; title: string; subtitle: string };
  services: Service[];
  storeFeatures: {
    eyebrow: string;
    title: string;
    subtitle: string;
    groups: FeatureGroup[];
    demoEyebrow: string;
    demoTitle: string;
    demoSubtitle: string;
  };
  workPage: { metaTitle: string; metaDescription: string; eyebrow: string; title: string; subtitle: string };
  projects: Project[];
  projectPage: { overview: string; challenge: string; solution: string; features: string; stack: string; next: string; type: string; category: string; website: string };
  process: { title: string; text: string }[];
  about: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    storyTitle: string;
    story: string[];
    nameTitle: string;
    nameText: string;
    valuesTitle: string;
    values: Item[];
    promiseTitle: string;
    promises: string[];
  };
  faqPage: { metaTitle: string; metaDescription: string; eyebrow: string; title: string; subtitle: string; items: QA[] };
  contact: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    formText: string;
    name: string;
    namePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    service: string;
    servicePlaceholder: string;
    serviceOptions: string[];
    budget: string;
    budgetOptions: string[];
    message: string;
    messagePlaceholder: string;
    sendWhatsapp: string;
    sendEmail: string;
    required: string;
    invalidEmail: string;
    invalidPhone: string;
    tooShort: string;
    success: string;
    sending: string;
    emailSent: string;
    emailFailed: string;
    openMailApp: string;
    privacyNote: string;
    directTitle: string;
    hoursLabel: string;
    hours: string;
    locationLabel: string;
    location: string;
    replyTitle: string;
    replyText: string;
    messageIntro: string;
  };
  dashboard: DashboardText;
  footer: {
    tagline: string;
    explore: string;
    servicesTitle: string;
    contactTitle: string;
    legal: string;
    privacy: string;
    terms: string;
    rights: string;
    builtWith: string;
    backToTop: string;
  };
  privacy: LegalDoc;
  terms: LegalDoc;
  notFound: { title: string; text: string; home: string; contact: string };
};
