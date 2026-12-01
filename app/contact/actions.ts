"use server";

import { quoteSchema, type QuoteData } from "@/lib/quote-schema";

export type SendResult = { ok: true } | { ok: false; reason: "invalid" | "not-configured" | "failed" };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const COND = { any: "Any", new: "New", refurbished: "Refurbished" } as const;
const TOPIC = { quote: "Quote request", dropshipping: "Dropshipping enquiry", services: "Services enquiry" } as const;

function render(d: QuoteData) {
  const rows = d.parts.map((p) => [p.part, String(p.qty), COND[p.condition]]);
  const facts: [string, string][] = [
    ["Name", d.name],
    ["E-mail", d.email],
    ["Company", d.company || "—"],
    ["Phone", d.phone || "—"],
    ["Dropship under their brand", d.dropship ? "Yes" : "No"],
  ];
  const text = [
    `${TOPIC[d.topic]} from ${d.name}`,
    "",
    ...facts.map(([k, v]) => `${k}: ${v}`),
    "",
    "Parts:",
    ...rows.map(([p, q, c]) => `  ${p}  × ${q}  (${c})`),
    "",
    d.notes ? `Notes:\n${d.notes}` : "",
  ].join("\n");
  const td = "padding:6px 12px;border-bottom:1px solid #d5e0ec;font:14px/20px ui-monospace,monospace";
  const html = `<div style="font:15px/24px system-ui,sans-serif;color:#061a33">
<h2 style="margin:0 0 16px">${esc(TOPIC[d.topic])}</h2>
<table style="border-collapse:collapse;margin-bottom:16px">${facts.map(([k, v]) => `<tr><td style="${td};color:#56677c">${esc(k)}</td><td style="${td}">${esc(v)}</td></tr>`).join("")}</table>
<table style="border-collapse:collapse"><tr><th style="${td};text-align:left">Part number</th><th style="${td};text-align:right">Qty</th><th style="${td};text-align:left">Condition</th></tr>
${rows.map(([p, q, c]) => `<tr><td style="${td}">${esc(p)}</td><td style="${td};text-align:right">${esc(q)}</td><td style="${td}">${esc(c)}</td></tr>`).join("")}</table>
${d.notes ? `<p style="white-space:pre-wrap;margin-top:16px">${esc(d.notes)}</p>` : ""}</div>`;
  return { text, html };
}

/**
 * Sends an RFQ to the sales inbox. Transport, in order:
 *   1. SMTP (the cPanel mailbox): SMTP_HOST, SMTP_USER, SMTP_PASSWORD
 *      (+ SMTP_PORT, default 465 with TLS; SMTP_SECURE=false for STARTTLS/plain)
 *   2. Resend: RESEND_API_KEY
 * The recipient is QUOTE_TO_EMAIL (or the SMTP user). Fails gracefully: with
 * neither configured it says so, and the form keeps the visitor's list.
 * Credentials live only in server environment variables.
 */
export async function sendQuote(input: unknown): Promise<SendResult> {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const d = parsed.data;
  if (d.website) return { ok: true }; // a bot filled the honeypot: accept silently, send nothing

  const env = process.env;
  const smtp = env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD;
  const to = (env.QUOTE_TO_EMAIL || (smtp ? env.SMTP_USER : "") || "").split(",").map((x) => x.trim()).filter(Boolean);
  if ((!smtp && !env.RESEND_API_KEY) || !to.length) {
    console.warn("[rfq] No mail transport configured (SMTP_* or RESEND_API_KEY + QUOTE_TO_EMAIL); the quote was not sent.");
    return { ok: false, reason: "not-configured" };
  }
  const { text, html } = render(d);
  const subject = `${TOPIC[d.topic]}: ${d.parts.length} line${d.parts.length === 1 ? "" : "s"} from ${d.company || d.name}`;

  try {
    if (smtp) {
      const { createTransport } = await import("nodemailer");
      const port = Number(env.SMTP_PORT || 465);
      const transport = createTransport({
        host: env.SMTP_HOST,
        port,
        secure: env.SMTP_SECURE ? env.SMTP_SECURE !== "false" : port === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
      });
      await transport.sendMail({
        from: env.QUOTE_FROM_EMAIL || `Million Circuits quotes <${env.SMTP_USER}>`,
        to,
        replyTo: `${d.name.replace(/[<>"]/g, "")} <${d.email}>`,
        subject,
        text,
        html,
      });
      return { ok: true };
    }
    const { Resend } = await import("resend");
    const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
      from: env.QUOTE_FROM_EMAIL || "Million Circuits quotes <onboarding@resend.dev>",
      to,
      replyTo: d.email,
      subject,
      text,
      html,
    });
    if (error) {
      console.error("[rfq] Resend error", error);
      return { ok: false, reason: "failed" };
    }
    return { ok: true };
  } catch (e) {
    console.error("[rfq] send failed", e);
    return { ok: false, reason: "failed" };
  }
}
