import { site } from "@/lib/site";

/**
 * Receives the contact form and emails it to the business inbox through Resend
 * (https://resend.com). Railway blocks outgoing SMTP on its smaller plans, so the
 * mail goes out over Resend's HTTPS API instead.
 *
 * Environment variables:
 * - RESEND_API_KEY      required. Without it the route answers 503 and the form falls back to the visitor's mail app.
 * - CONTACT_TO_EMAIL    optional, defaults to the site email.
 * - CONTACT_FROM_EMAIL  optional, defaults to "Shabaka Website <website@<site domain>>". The domain must be verified in Resend.
 */

const LIMITS = { name: 80, phone: 20, email: 120, service: 80, budget: 80, message: 1500 } as const;
type Field = keyof typeof LIMITS;

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return recent.length > MAX_PER_WINDOW;
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

/** For single-line values such as the subject: no line breaks allowed. */
function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ");
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  // Only accept submissions coming from this site.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const siteHost = new URL(site.url).host;
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      return json(403, { error: "forbidden" });
    }
    const allowed = [host, siteHost, `www.${siteHost}`];
    if (!allowed.includes(originHost)) return json(403, { error: "forbidden" });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return json(429, { error: "rate_limited" });

  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 10_000) return json(413, { error: "too_large" });
    data = JSON.parse(raw);
    if (!data || typeof data !== "object") throw new Error("bad body");
  } catch {
    return json(400, { error: "invalid" });
  }

  // Honeypot: real visitors never see or fill this field.
  if (clean(data.website, 200)) return json(200, { ok: true });

  const f = Object.fromEntries((Object.keys(LIMITS) as Field[]).map((k) => [k, clean(data[k], LIMITS[k])])) as Record<Field, string>;
  const phoneDigits = f.phone.replace(/\D/g, "");
  const valid =
    f.name.length >= 2 &&
    /^\+?[0-9\s\-()]{7,20}$/.test(f.phone) &&
    phoneDigits.length >= 7 &&
    (!f.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) &&
    f.service.length > 0 &&
    f.message.length >= 10;
  if (!valid) return json(400, { error: "invalid" });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set; cannot send the message.");
    return json(503, { error: "not_configured" });
  }

  const domain = siteHost.replace(/^www\./, "").replace(/:\d+$/, "");
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || `Shabaka Website <website@${domain}>`;

  const rows: [string, string][] = [
    ["Name", f.name],
    ["Phone", f.phone],
    ["Email", f.email || "(not given)"],
    ["Service", f.service],
    ["Budget", f.budget || "(not given)"],
  ];
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), "", "Message:", f.message].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">
<h2 style="margin:0 0 12px">New message from the website</h2>
<table style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#555">${k}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("")}</table>
<p style="margin:16px 0 4px;color:#555">Message:</p>
<div style="white-space:pre-wrap;border-left:3px solid #2f6fed;padding:8px 12px;background:#f5f7fb" dir="auto">${escapeHtml(f.message)}</div>
<p style="margin-top:16px;color:#888;font-size:13px">Reply directly to this email to answer ${f.email ? escapeHtml(f.email) : "the client (they did not leave an email, use their phone number)"}.</p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        ...(f.email ? { reply_to: f.email } : {}),
        subject: oneLine(`New inquiry: ${f.service} | ${f.name}`),
        text,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend error", res.status, await res.text().catch(() => ""));
      return json(502, { error: "send_failed" });
    }
  } catch (error) {
    console.error("[contact] Resend request failed", error);
    return json(502, { error: "send_failed" });
  }

  return json(200, { ok: true });
}
