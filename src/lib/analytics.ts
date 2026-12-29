/**
 * Google Analytics 4, loaded only when NEXT_PUBLIC_GA_ID is set and the visitor accepted
 * analytics cookies (see components/layout/Analytics.tsx). Never pass personal details here.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsEvent =
  /** A form reached us, or was handed to WhatsApp: the main result to follow. */
  | "generate_lead"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "project_visit";

export function track(event: AnalyticsEvent, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
}
