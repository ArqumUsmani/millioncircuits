"use server";

import { Resend } from "resend";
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
 * Sends an RFQ to the sales inbox through Resend. Fails gracefully: without
 * RESEND_API_KEY / QUOTE_TO_EMAIL it says so, and the form keeps the
 * visitor's list so nothing is lost.
 */
export async function sendQuote(input: unknown): Promise<SendResult> {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const d = parsed.data;
  if (d.website) return { ok: true }; // a bot filled the honeypot: accept silently, send nothing

  const key = process.env.RESEND_API_KEY;
  const to = process.env.QUOTE_TO_EMAIL;
  if (!key || !to) {
    console.warn("[rfq] RESEND_API_KEY or QUOTE_TO_EMAIL is not set; the quote was not sent.");
    return { ok: false, reason: "not-configured" };
  }
  const from = process.env.QUOTE_FROM_EMAIL || "Million Circuits quotes <onboarding@resend.dev>";
  const { text, html } = render(d);
  try {
    const { error } = await new Resend(key).emails.send({
      from,
      to: to.split(",").map((s) => s.trim()),
      replyTo: d.email,
      subject: `${TOPIC[d.topic]}: ${d.parts.length} line${d.parts.length === 1 ? "" : "s"} from ${d.company || d.name}`,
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
