// Site-wide facts. Every contact detail, stat and testimonial lives here.
// Nothing is invented: unconfirmed values are `todo(...)` and render as
// visible placeholders until the client supplies them.

export type Todo = { todo: string };
export const todo = (what: string): Todo => ({ todo: what });
export const isTodo = (v: unknown): v is Todo => typeof v === "object" && v !== null && "todo" in v;

export const site = {
  name: "Million Circuits",
  role: "IT hardware sales, new and certified refurbished.",
  // Confirmed by the client (2026-12-01): the domain of the quote mailbox.
  url: "https://millioncircuits.com",

  contact: {
    email: "quote@millioncircuits.com", // confirmed by the client, 2026-12-01
    phone: todo("sales phone number"),
    address: todo("warehouse / office address"),
    hours: "9 AM – 5 PM, Eastern Time", // confirmed by the client, 2026-12-02
  },

  // Where orders ship from and to (About page). Confirmed by the client, 2026-12-02.
  shipsFrom: "USA",
  shipsTo: "Worldwide",

  // Stats and testimonials: empty until real, verifiable numbers and quotes exist.
  stats: [] as { label: string; value: string; source: string }[],
  testimonials: [] as { quote: string; name: string; company: string }[],

  nav: [
    { label: "Services", href: "/services" },
    { label: "Dropshipping", href: "/dropshipping" },
    { label: "About", href: "/about" },
  ],

  legal: [
    { label: "Privacy", href: "/legal/privacy" },
    { label: "Terms", href: "/legal/terms" },
    { label: "Warranty and returns", href: "/legal/warranty" },
  ],
} as const;
