import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "About Million Circuits.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"About","title":"We sell hardware the way ","em":"we would want to buy it."});
}
