import type { Locale } from "@/lib/i18n";
import { ar } from "./ar";
import { en } from "./en";
import type { Dictionary, ProjectSlug, ServiceSlug } from "./types";

const dictionaries: Record<Locale, Dictionary> = { en, ar };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

import { PROJECT_SLUGS, SERVICE_SLUGS } from "@/lib/routes";

export const serviceSlugs: ServiceSlug[] = [...SERVICE_SLUGS];
export const projectSlugs: ProjectSlug[] = [...PROJECT_SLUGS];

// Keep the route list and the content in sync (checked at build time).
for (const dict of Object.values(dictionaries)) {
  if (dict.services.map((s) => s.slug).join() !== SERVICE_SLUGS.join() || dict.projects.map((p) => p.slug).join() !== PROJECT_SLUGS.join()) {
    throw new Error("Route slugs and content are out of sync");
  }
}

export type { Dictionary };
