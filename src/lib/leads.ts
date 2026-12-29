/** Rules for the website forms, shared by the browser and the server. */
export type LeadKind = "contact" | "booking" | "audit";

export const LEAD_LIMITS = {
  name: 80,
  phone: 20,
  email: 120,
  service: 80,
  budget: 80,
  message: 1500,
  business: 100,
  link: 200,
  focus: 200,
  topic: 80,
  date: 10,
  time: 60,
} as const;
export type LeadField = keyof typeof LEAD_LIMITS;

/** Removes control characters and trims, so nothing unexpected ends up in the message. */
export function cleanField(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function isPhone(value: string) {
  return /^\+?[0-9\s\-()]{7,20}$/.test(value) && value.replace(/\D/g, "").length >= 7;
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/** Today's date in Lebanon, as YYYY-MM-DD. */
export function beirutDate(offsetDays = 0) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut" }).format(new Date(Date.now() + offsetDays * 86_400_000));
}

/** A consultation day: from tomorrow, up to 90 days ahead, Monday to Saturday. */
export function isBookableDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== value) return false;
  return day.getUTCDay() !== 0 && value >= beirutDate(1) && value <= beirutDate(90);
}
