// What we sell: the six home-page categories. Each starts a quote for that
// kind of hardware (we sell by quote, not from a catalogue). Descriptions
// name kinds of hardware, never brands or stock levels.

export type CategoryId = "networking" | "security" | "wireless" | "servers" | "components" | "optics";

export type Category = {
  id: CategoryId;
  /** One word for the corner badge. */
  badge: string;
  title: string;
  /** "domain / domain" meta line. */
  meta: string[];
  /** Starts a quote with the category noted. */
  href: string;
};

export const categories: Category[] = [
  { id: "networking", badge: "Networking", title: "Switching and routing", meta: ["Access", "Core", "Edge"], href: "/contact?need=networking" },
  { id: "security", badge: "Security", title: "Firewalls", meta: ["Perimeter", "Branch"], href: "/contact?need=security" },
  { id: "wireless", badge: "Wireless", title: "Wireless", meta: ["Access points", "Controllers"], href: "/contact?need=wireless" },
  { id: "servers", badge: "Compute", title: "Servers and storage", meta: ["Rack", "Tower", "Arrays"], href: "/contact?need=servers" },
  { id: "components", badge: "Parts", title: "Components", meta: ["CPU", "Memory", "Drives", "PSUs"], href: "/contact?need=components" },
  { id: "optics", badge: "Optics", title: "Optics and cabling", meta: ["Transceivers", "Fiber", "DAC"], href: "/contact?need=optics" },
];
