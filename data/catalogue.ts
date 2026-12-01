// Typed access to the product catalogue (data/products.json).
// The JSON is a SAMPLE until the live inventory feed replaces it: see `catalogue.sample`.
import raw from "./products.json";

export type CategoryKey = "networking" | "servers" | "components" | "optics";
export type ProductType =
  | "switch"
  | "router"
  | "firewall"
  | "wireless"
  | "server"
  | "storage"
  | "cpu"
  | "memory"
  | "drive"
  | "psu"
  | "transceiver"
  | "dac"
  | "fiber";
export type Condition = "new" | "refurbished";
export type Stock = "in-stock" | "low" | "on-request";

export type Product = {
  part: string;
  brand: string;
  title: string;
  category: CategoryKey;
  type: ProductType;
  condition: Condition[];
  stock: Stock;
  specs: string[];
};

export const CATEGORIES: { key: CategoryKey; label: string; types: ProductType[] }[] = [
  { key: "networking", label: "Networking", types: ["switch", "router", "firewall", "wireless"] },
  { key: "servers", label: "Servers & storage", types: ["server", "storage"] },
  { key: "components", label: "Components", types: ["cpu", "memory", "drive", "psu"] },
  { key: "optics", label: "Optics & cabling", types: ["transceiver", "fiber", "dac"] },
];

export const TYPE_LABEL: Record<ProductType, string> = {
  switch: "Switches",
  router: "Routers",
  firewall: "Firewalls",
  wireless: "Wireless",
  server: "Servers",
  storage: "Storage",
  cpu: "CPU",
  memory: "Memory",
  drive: "Drives",
  psu: "PSUs",
  transceiver: "Transceivers",
  fiber: "Fiber",
  dac: "DAC",
};

/** One-word badge per type (singular). */
export const TYPE_BADGE: Record<ProductType, string> = {
  switch: "Switch",
  router: "Router",
  firewall: "Firewall",
  wireless: "Access point",
  server: "Server",
  storage: "Storage",
  cpu: "CPU",
  memory: "Memory",
  drive: "Drive",
  psu: "PSU",
  transceiver: "Optic",
  fiber: "Fiber",
  dac: "DAC",
};

export const CONDITION_LABEL: Record<Condition, string> = { new: "New", refurbished: "Refurbished" };
export const STOCK_LABEL: Record<Stock, string> = { "in-stock": "In stock", low: "Low stock", "on-request": "On request" };

export const catalogue = raw as { sample: boolean; note: string; items: Product[] };
export const products: Product[] = catalogue.items;

/** Loose part-number key: case and punctuation don't matter ("c9300 48p" finds C9300-48P). */
export const partKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
