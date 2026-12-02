import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits supports dropshipping: you resell the hardware, we ship it as you.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"Dropshipping","title":"You resell. ","em":"We ship it as you."});
}
