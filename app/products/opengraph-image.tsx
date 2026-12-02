import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits products: every part, by its number.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"Products","title":"Every part, ","em":"by its number."});
}
