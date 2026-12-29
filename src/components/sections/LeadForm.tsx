"use client";

import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { buttonClass, ExternalButton } from "@/components/ui/Button";
import type { Dictionary } from "@/content/types";
import { track } from "@/lib/analytics";
import { beirutDate, cleanField, isBookableDate, isEmail, isPhone, LEAD_LIMITS, type LeadField } from "@/lib/leads";
import { whatsappLink } from "@/lib/site";

type Props = { t: Dictionary["leadForm"] } & (
  | { kind: "booking"; copy: Dictionary["booking"] }
  | { kind: "audit"; copy: Dictionary["audit"] }
);
type Values = Partial<Record<LeadField, string>>;
/** Two fields side by side: labels, inputs and errors share rows, so a label that wraps never pushes its input out of line. */
const PAIR = "grid gap-5 sm:grid-cols-2 sm:gap-y-0 sm:*:row-span-3 sm:*:grid sm:*:grid-rows-subgrid [&_label]:self-end";
type Status = "idle" | "sending" | "sent" | "failed";

/**
 * Short form for a consultation or a free audit. It is sent to our server, which emails it
 * to the business inbox; if that is not possible, the same details open in WhatsApp.
 */
export function LeadForm(props: Props) {
  const { t, kind, copy } = props;
  const id = useId();
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Values>({});
  const [status, setStatus] = useState<Status>("idle");
  const [website, setWebsite] = useState("");

  const get = (key: LeadField) => cleanField(values[key] ?? "", LEAD_LIMITS[key]);
  const set = (key: LeadField, value: string) => {
    setValues((v) => ({ ...v, [key]: value.slice(0, LEAD_LIMITS[key]) }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (status === "failed") setStatus("idle");
  };

  const validate = () => {
    const e: Values = {};
    if (kind === "audit" && get("business").length < 2) e.business = t.required;
    if (kind === "booking") {
      if (!get("topic")) e.topic = t.required;
      if (!get("date")) e.date = t.required;
      else if (!isBookableDate(get("date"))) e.date = t.invalidDate;
      if (!get("time")) e.time = t.required;
    }
    if (get("name").length < 2) e.name = t.required;
    if (!get("phone")) e.phone = t.required;
    else if (!isPhone(get("phone"))) e.phone = t.invalidPhone;
    if (get("email") && !isEmail(get("email"))) e.email = t.invalidEmail;
    return e;
  };

  const labels: Partial<Record<LeadField, string>> =
    props.kind === "booking"
      ? { topic: props.copy.topic, date: props.copy.date, time: props.copy.time, name: t.name, phone: t.phone, email: t.email, message: props.copy.notes }
      : { business: props.copy.business, link: props.copy.link, focus: props.copy.focus, name: t.name, phone: t.phone, email: t.email };
  const fields = Object.keys(labels) as LeadField[];

  const whatsappText = () => [copy.messageIntro, "", ...fields.filter((k) => get(k)).map((k) => `${labels[k]!.replace(/[?؟:]$/, "")}: ${get(k)}`)].join("\n");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    const e = validate();
    setErrors(e);
    const first = fields.find((k) => e[k]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, website, ...Object.fromEntries(fields.map((k) => [k, get(k)])) }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("generate_lead", { form: kind, method: "form" });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-6 text-emerald-100">
        <CheckCircle2 className="size-8 text-emerald-300" aria-hidden="true" />
        <p className="text-base leading-relaxed">{copy.success}</p>
      </div>
    );
  }

  const inputClass = (key: LeadField) =>
    `mt-2 block w-full rounded-2xl border bg-ink-950/50 px-4 py-3.5 text-[16px] text-white placeholder:text-silver-500 transition-colors focus:border-brand-300/60 focus:bg-ink-950/70 focus:outline-none sm:text-sm ${errors[key] ? "border-rose-400/60" : "border-brand-200/15"}`;
  const aria = (key: LeadField) => ({ "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${id}-${key}-error` : undefined });
  const error = (key: LeadField) =>
    errors[key] ? (
      <p id={`${id}-${key}-error`} className="mt-1.5 text-xs text-rose-300">
        {errors[key]}
      </p>
    ) : null;
  const label = (key: LeadField, required: boolean): ReactNode => (
    <>
      {labels[key]} {required ? <span className="text-brand-300">*</span> : <span className="text-xs font-normal text-silver-400">({t.optional})</span>}
    </>
  );

  const field = (key: LeadField, placeholder: string, required: boolean, extra: React.ComponentProps<"input"> = {}) => (
    <div>
      <label htmlFor={`${id}-${key}`} className="block text-sm font-medium text-silver-100">
        {label(key, required)}
      </label>
      <input id={`${id}-${key}`} name={key} required={required} value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} className={inputClass(key)} {...aria(key)} {...extra} />
      {error(key)}
    </div>
  );

  const choice = (key: LeadField, options: string[], required: boolean) => (
    <fieldset>
      <legend className="text-sm font-medium text-silver-100">{label(key, required)}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option, i) => {
          const checked = values[key] === option;
          return (
            <label
              key={option}
              className={`cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-300 ${checked ? "border-brand-300/60 bg-brand-400/20 text-white" : "border-brand-200/15 text-silver-200 hover:border-brand-200/35"}`}
            >
              <input type="radio" name={`${id}-${key}`} value={option} checked={checked} onChange={() => set(key, option)} className="sr-only" id={i === 0 ? `${id}-${key}` : undefined} {...aria(key)} />
              {option}
            </label>
          );
        })}
      </div>
      {error(key)}
    </fieldset>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative flex flex-col gap-5">
      {/* Honeypot for spam bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="sr-only">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      {props.kind === "booking" ? (
        <>
          {choice("topic", props.copy.topicOptions, true)}
          <div className="grid gap-5 sm:grid-cols-[minmax(0,13rem)_1fr]">
            {/* the first and last day are set on focus: the page itself is built ahead of time */}
            <div>
              {field("date", "", true, {
                type: "date",
                dir: "ltr",
                onFocus: (e) => {
                  e.currentTarget.min = beirutDate(1);
                  e.currentTarget.max = beirutDate(90);
                },
                style: { colorScheme: "dark" },
              })}
              {errors.date ? null : <p className="mt-1.5 text-xs text-silver-400">{props.copy.dateNote}</p>}
            </div>
            {choice("time", props.copy.timeOptions, true)}
          </div>
        </>
      ) : (
        <>
          <div className={PAIR}>
            {field("business", props.copy.businessPlaceholder, true, { autoComplete: "organization" })}
            {field("link", props.copy.linkPlaceholder, false, { dir: "ltr", inputMode: "url", autoCapitalize: "none", className: `${inputClass("link")} rtl:text-right` })}
          </div>
          {choice("focus", props.copy.focusOptions, false)}
        </>
      )}

      <div className={PAIR}>
        {field("name", t.namePlaceholder, true, { autoComplete: "name" })}
        {field("phone", t.phonePlaceholder, true, { type: "tel", inputMode: "tel", autoComplete: "tel", dir: "ltr", className: `${inputClass("phone")} rtl:text-right` })}
      </div>
      {field("email", t.emailPlaceholder, false, { type: "email", inputMode: "email", autoComplete: "email", dir: "ltr", className: `${inputClass("email")} rtl:text-right` })}
      {props.kind === "booking" ? (
        <div>
          <label htmlFor={`${id}-message`} className="block text-sm font-medium text-silver-100">
            {label("message", false)}
          </label>
          <textarea id={`${id}-message`} name="message" rows={3} value={values.message ?? ""} onChange={(e) => set("message", e.target.value)} placeholder={props.copy.notesPlaceholder} className={`${inputClass("message")} resize-y`} />
        </div>
      ) : null}

      <button type="submit" disabled={status === "sending"} aria-busy={status === "sending"} className={buttonClass("primary", "lg", "w-full disabled:cursor-wait")}>
        {status === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {status === "sending" ? t.sending : copy.submit}
      </button>
      <p className="text-xs text-silver-400">{t.privacyNote}</p>

      <div aria-live="polite">
        {status === "failed" ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-brand-300/25 bg-brand-400/10 p-4 text-sm text-silver-100">
            <p>{t.notSent}</p>
            <ExternalButton href={whatsappLink(whatsappText())} onClick={() => track("generate_lead", { form: kind, method: "whatsapp" })} className="w-full">
              <WhatsAppIcon size={18} />
              {t.sendWhatsapp}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ExternalButton>
          </div>
        ) : null}
      </div>
    </form>
  );
}
