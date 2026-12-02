import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits dropshipping: sell the hardware, we ship it as you.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"Dropshipping","title":"Sell the hardware. ","em":"We ship it as you."});
}
