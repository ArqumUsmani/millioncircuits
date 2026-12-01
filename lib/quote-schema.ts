import { z } from "zod";

// One schema for the RFQ form (client, via React Hook Form) and the server
// action (which never trusts the client and validates again).
// Error messages say what to do.

export const TOPICS = ["quote", "dropshipping", "services"] as const;
export const CONDITIONS = ["any", "new", "refurbished"] as const;

export const partLine = z.object({
  part: z
    .string()
    .trim()
    .min(2, { error: "Enter the part number, or remove this line." })
    .max(64, { error: "Keep a part number under 64 characters." }),
  qty: z
    .number({ error: "Enter a quantity, 1 or more." })
    .int({ error: "Use a whole number." })
    .min(1, { error: "Enter a quantity, 1 or more." })
    .max(100000, { error: "For more than 100,000, tell us in the notes." }),
  condition: z.enum(CONDITIONS),
});

const optional = (max: number) => z.string().trim().max(max, { error: `Keep this under ${max} characters.` });

export const quoteSchema = z.object({
  topic: z.enum(TOPICS),
  parts: z.array(partLine).min(1, { error: "Add at least one part number." }).max(200, { error: "For more than 200 lines, attach them in the notes." }),
  name: z.string().trim().min(2, { error: "Tell us your name." }).max(120),
  email: z.email({ error: "Enter an e-mail address we can reply to, like name@company.com." }),
  company: optional(120),
  phone: optional(40),
  dropship: z.boolean(),
  notes: optional(4000),
  /** Honeypot: people never see it, so it stays empty. */
  website: z.string().max(0).optional(),
});

export type QuoteInput = z.input<typeof quoteSchema>;
export type QuoteData = z.output<typeof quoteSchema>;
