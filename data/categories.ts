// What we supply: the six home-page categories. Each maps to a filter on
// /products. Descriptions name kinds of hardware, never brands or
// stock levels.

export type CategoryId = "networking" | "security" | "wireless" | "servers" | "components" | "optics";

export type Category = {
  id: CategoryId;
  /** One word for the corner badge. */
  badge: string;
  title: string;
  /** "domain / domain" meta line. */
  meta: string[];
  /** The matching filter on /products. */
  href: string;
};

export const categories: Category[] = [
  { id: "networking", badge: "Networking", title: "Switching and routing", meta: ["Access", "Core", "Edge"], href: "/products?category=networking" },
  { id: "security", badge: "Security", title: "Firewalls", meta: ["Perimeter", "Branch"], href: "/products?category=networking&type=firewall" },
  { id: "wireless", badge: "Wireless", title: "Wireless", meta: ["Access points", "Controllers"], href: "/products?category=networking&type=wireless" },
  { id: "servers", badge: "Compute", title: "Servers and storage", meta: ["Rack", "Tower", "Arrays"], href: "/products?category=servers" },
  { id: "components", badge: "Parts", title: "Components", meta: ["CPU", "Memory", "Drives", "PSUs"], href: "/products?category=components" },
  { id: "optics", badge: "Optics", title: "Optics and cabling", meta: ["Transceivers", "Fiber", "DAC"], href: "/products?category=optics" },
];
