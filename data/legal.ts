// Legal pages. These are DRAFT STRUCTURES, not legal advice: every policy
// decision is a [TODO] for the client and their counsel to fill in and
// approve before launch. Nothing here invents a period, a fee or a law.

export type LegalDoc = {
  slug: "privacy" | "terms" | "warranty";
  label: string;
  title: string;
  /** Heading phrase set in signal. */
  em: string;
  lead: string;
  sections: { h: string; p: string[] }[];
};

const T = (s: string) => `[TODO: ${s}]`;

export const legal: LegalDoc[] = [
  {
    slug: "privacy",
    label: "Privacy",
    title: "What we keep, ",
    em: "and why.",
    lead: "What we collect when you use this site or ask for a quote, what we do with it, and how to have it removed.",
    sections: [
      {
        h: "What we collect",
        p: [
          "When you send a quote request: your name, e-mail address, company, phone number if you give it, and the parts you ask about.",
          "This site stores your quote list and your board-lights setting in your own browser (local storage). It does not leave your device until you send the form.",
          T("analytics or other tools, if any are added, and what they collect"),
        ],
      },
      {
        h: "Why we use it",
        p: ["To answer your request, prepare a quote and fulfil orders you place with us.", T("any other purposes, and the legal basis for each")],
      },
      {
        h: "Who we share it with",
        p: [
          "Our e-mail provider, to deliver your request to us. Carriers, to ship your orders.",
          T("full list of processors and where they store data"),
        ],
      },
      { h: "How long we keep it", p: [T("retention periods")] },
      { h: "Your rights", p: [T("access, correction and deletion rights that apply, and how to use them"), T("contact for privacy requests")] },
    ],
  },
  {
    slug: "terms",
    label: "Terms",
    title: "How we ",
    em: "work together.",
    lead: "The terms that apply when you ask for a quote, place an order or dropship through us.",
    sections: [
      { h: "Who we are", p: [T("legal entity name, registration number and registered address")] },
      {
        h: "Quotes and orders",
        p: ["A quote lists price, condition and availability for each line. An order is placed when we accept your purchase order.", T("how long a quote is valid and how prices may change")],
      },
      { h: "Payment", p: [T("payment terms, methods and currency")] },
      { h: "Shipping and risk", p: [T("delivery terms, when ownership and risk pass to you")] },
      { h: "Dropshipping", p: ["When we dropship for you, we ship under your name and do not market to your customers.", T("reseller obligations and fees")] },
      { h: "Liability", p: [T("limitation of liability")] },
      { h: "Governing law", p: [T("governing law and jurisdiction")] },
    ],
  },
  {
    slug: "warranty",
    label: "Warranty and returns",
    title: "Tested before it ships. ",
    em: "Covered after.",
    lead: "What our warranty covers, for how long, and how to return a part.",
    sections: [
      {
        h: "What is covered",
        p: ["Every part we sell, new or certified refurbished, is covered against defects.", T("warranty period for new parts"), T("warranty period for refurbished parts")],
      },
      { h: "What is not covered", p: [T("exclusions: physical damage, misuse, consumables, software licences")] },
      {
        h: "How to return a part",
        p: ["Contact us with your order reference and the part number. We reply with a return authorisation and instructions.", T("return window and who pays return shipping")],
      },
      { h: "Repair, replacement or refund", p: [T("how a valid claim is settled")] },
      { h: "Dropship returns", p: [T("how returns from your customers are routed and handled")] },
    ],
  },
];
