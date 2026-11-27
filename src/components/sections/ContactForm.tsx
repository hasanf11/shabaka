"use client";

import { CheckCircle2, Mail } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/Button";
import type { Dictionary } from "@/content/types";
import { mailtoLink, whatsappLink } from "@/lib/site";

type Fields = { name: string; phone: string; email: string; service: string; budget: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Channel = "whatsapp" | "email";

const LIMITS: Record<keyof Fields, number> = { name: 80, phone: 20, email: 120, service: 80, budget: 80, message: 1500 };

/** Removes control characters and trims, so nothing unexpected ends up in the message. */
function clean(value: string, max: number) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function ContactForm({ t }: { t: Dictionary["contact"] }) {
  const id = useId();
  const [fields, setFields] = useState<Fields>({ name: "", phone: "", email: "", service: "", budget: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value.slice(0, LIMITS[key]) }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    const name = clean(fields.name, LIMITS.name);
    const phone = clean(fields.phone, LIMITS.phone);
    const email = clean(fields.email, LIMITS.email);
    const message = clean(fields.message, LIMITS.message);
    if (name.length < 2) e.name = t.required;
    if (!phone) e.phone = t.required;
    else if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone) || phone.replace(/\D/g, "").length < 7) e.phone = t.invalidPhone;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = t.invalidEmail;
    if (!fields.service) e.service = t.required;
    if (!message) e.message = t.required;
    else if (message.length < 10) e.message = t.tooShort;
    return e;
  };

  const compose = () => {
    const lines = [
      t.messageIntro,
      "",
      `${t.name}: ${clean(fields.name, LIMITS.name)}`,
      `${t.phone}: ${clean(fields.phone, LIMITS.phone)}`,
      fields.email ? `${t.emailLabel}: ${clean(fields.email, LIMITS.email)}` : null,
      `${t.service}: ${fields.service}`,
      fields.budget ? `${t.budget}: ${fields.budget}` : null,
      "",
      clean(fields.message, LIMITS.message),
    ];
    return lines.filter((l) => l !== null).join("\n");
  };

  const send = (channel: Channel) => {
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    const body = compose();
    if (channel === "whatsapp") {
      window.open(whatsappLink(body), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = mailtoLink(`${fields.service} | ${clean(fields.name, LIMITS.name)}`, body);
    }
    setSent(true);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send("whatsapp");
  };

  const input =
    "mt-2 block w-full rounded-2xl border bg-ink-950/50 px-4 py-3.5 text-[16px] text-white placeholder:text-silver-500 transition-colors focus:border-brand-300/60 focus:bg-ink-950/70 focus:outline-none sm:text-sm";
  const border = (key: keyof Fields) => (errors[key] ? "border-rose-400/60" : "border-brand-200/15");
  const describedBy = (key: keyof Fields) => (errors[key] ? `${id}-${key}-error` : undefined);
  const errorText = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`${id}-${k}-error`} className="mt-1.5 text-xs text-rose-300">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-medium text-silver-100">
            {t.name} <span className="text-brand-300">*</span>
          </label>
          <input id={`${id}-name`} name="name" autoComplete="name" required value={fields.name} onChange={(e) => set("name")(e.target.value)} placeholder={t.namePlaceholder} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} className={`${input} ${border("name")}`} />
          {errorText("name")}
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="text-sm font-medium text-silver-100">
            {t.phone} <span className="text-brand-300">*</span>
          </label>
          <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required value={fields.phone} onChange={(e) => set("phone")(e.target.value)} placeholder={t.phonePlaceholder} aria-invalid={Boolean(errors.phone)} aria-describedby={describedBy("phone")} className={`${input} ${border("phone")} rtl:text-right`} />
          {errorText("phone")}
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="text-sm font-medium text-silver-100">
          {t.emailLabel}
        </label>
        <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" value={fields.email} onChange={(e) => set("email")(e.target.value)} placeholder={t.emailPlaceholder} aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email")} className={`${input} ${border("email")} rtl:text-right`} />
        {errorText("email")}
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-silver-100">
          {t.service} <span className="text-brand-300">*</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-describedby={describedBy("service")}>
          {t.serviceOptions.map((option, i) => {
            const checked = fields.service === option;
            return (
              <label key={option} className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-300 ${checked ? "border-brand-300/60 bg-brand-400/20 text-white" : "border-brand-200/15 text-silver-200 hover:border-brand-200/35"}`}>
                <input type="radio" name="service" value={option} checked={checked} onChange={() => set("service")(option)} className="sr-only" id={i === 0 ? `${id}-service` : undefined} />
                {option}
              </label>
            );
          })}
        </div>
        {errorText("service")}
      </fieldset>

      <div>
        <label htmlFor={`${id}-budget`} className="text-sm font-medium text-silver-100">
          {t.budget}
        </label>
        <select id={`${id}-budget`} name="budget" value={fields.budget} onChange={(e) => set("budget")(e.target.value)} className={`${input} border-brand-200/15 appearance-none`}>
          <option value="">{t.budgetOptions[0]}</option>
          {t.budgetOptions.slice(1).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="text-sm font-medium text-silver-100">
          {t.message} <span className="text-brand-300">*</span>
        </label>
        <textarea id={`${id}-message`} name="message" rows={5} required value={fields.message} onChange={(e) => set("message")(e.target.value)} placeholder={t.messagePlaceholder} aria-invalid={Boolean(errors.message)} aria-describedby={describedBy("message")} className={`${input} ${border("message")} resize-y`} />
        {errorText("message")}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" className={buttonClass("primary", "lg", "w-full sm:flex-1")}>
          <WhatsAppIcon size={18} />
          {t.sendWhatsapp}
        </button>
        <button type="button" onClick={() => send("email")} className={buttonClass("secondary", "lg", "w-full sm:flex-1")}>
          <Mail className="size-4" aria-hidden="true" />
          {t.sendEmail}
        </button>
      </div>
      <p className="text-xs text-silver-400">{t.privacyNote}</p>
      {sent ? (
        <p role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {t.success}
        </p>
      ) : null}
    </form>
  );
}
