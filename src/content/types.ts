import type { IconName } from "@/components/icons";

export type Item = { title: string; text: string; icon?: IconName };
export type QA = { q: string; a: string };

export type ServiceSlug = "websites" | "ecommerce" | "mobile-apps" | "odoo";
export type ProjectSlug = "mwm-interior" | "gg-group" | "kem-engineering" | "arz" | "jadeer-organics" | "chaletna";
/** Built for a real client, or our own idea made to show what we can do. */
export type ProjectKind = "client" | "concept";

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
  kind: ProjectKind;
  /** Short label shown on the project card, e.g. "3D scroll experience". */
  badge?: string;
  experience?: ProjectExperience;
  name: string;
  /** Leave out while the site is not public yet: no live link is shown. */
  url?: string;
  /** Shown in the browser bar. */
  host: string;
  /** e.g. "Launching soon", for a project without a public link. */
  status?: string;
  category: string;
  type: string;
  summary: string;
  metaDescription: string;
  /** Client projects: what the client asked for. Concepts: the idea behind it. */
  challenge: string;
  solution: string;
  highlights: string[];
  features: Item[];
  stack: string[];
};

/** A real quote from a real client, published with their permission. */
export type Testimonial = { quote: string; name: string; role: string; company: string; project?: ProjectSlug };

export type Founder = { name: string; role: string; bio: string; expertise: string[]; linkedin?: string };

/** One of the three things we are known for, on the home page. */
export type Expertise = Item & { points: string[]; cta: string; href: string };

/** Text shared by the short lead forms (consultation and audit). */
export type LeadFormText = {
  name: string;
  namePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  optional: string;
  required: string;
  invalidPhone: string;
  invalidEmail: string;
  invalidDate: string;
  sending: string;
  notSent: string;
  sendWhatsapp: string;
  privacyNote: string;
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
    audit: string;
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
    bookCall: string;
    learnMore: string;
    viewCase: string;
    viewConcept: string;
    visitSite: string;
    whatsapp: string;
    call: string;
    email: string;
    instagram: string;
    allServices: string;
    allWork: string;
    included: string;
    idealFor: string;
    whatYouGet: string;
    questions: string;
    liveSite: string;
    previewNote: string;
    previewNoteOffline: string;
    home: string;
    chatNow: string;
  };
  home: {
    hero: {
      eyebrow: string;
      titleLead: string;
      titleAccent: string;
      rotating: string[];
      subtitle: string;
      primary: string;
      secondary: string;
      points: string[];
    };
    assurances: Item[];
    expertise: { eyebrow: string; title: string; subtitle: string; items: Expertise[] };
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
    services: { eyebrow: string; title: string; subtitle: string };
    spotlight: { eyebrow: string; title: string; subtitle: string; bullets: string[]; cta: string };
    work: { eyebrow: string; title: string; subtitle: string; more: string };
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
  workPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    groups: Record<ProjectKind, { label: string; title: string; text: string }>;
  };
  projects: Project[];
  projectPage: {
    overview: string;
    challenge: string;
    solution: string;
    features: string;
    conceptChallenge: string;
    conceptSolution: string;
    conceptFeatures: string;
    conceptNote: string;
    stack: string;
    next: string;
    type: string;
    category: string;
    website: string;
  };
  /** Sections stay hidden while `items` is empty. Only real, approved quotes and facts go here. */
  testimonials: { eyebrow: string; title: string; subtitle: string; items: Testimonial[] };
  founders: { eyebrow: string; title: string; subtitle: string; items: Founder[] };
  leadForm: LeadFormText;
  audit: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    checksTitle: string;
    checks: Item[];
    steps: { title: string; text: string }[];
    stepsTitle: string;
    formTitle: string;
    formText: string;
    business: string;
    businessPlaceholder: string;
    link: string;
    linkPlaceholder: string;
    focus: string;
    focusOptions: string[];
    submit: string;
    success: string;
    messageIntro: string;
  };
  booking: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    formText: string;
    topic: string;
    topicOptions: string[];
    date: string;
    dateNote: string;
    time: string;
    timeOptions: string[];
    notes: string;
    notesPlaceholder: string;
    submit: string;
    success: string;
    messageIntro: string;
    expectTitle: string;
    expect: string[];
  };
  consent: { text: string; accept: string; decline: string; more: string; label: string; change: string };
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
