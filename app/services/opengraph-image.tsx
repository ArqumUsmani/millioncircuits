import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits services: from the part number to the rack.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"Services","title":"From the part number ","em":"to the rack."});
}
