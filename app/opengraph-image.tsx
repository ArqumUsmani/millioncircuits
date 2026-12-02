import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits: IT hardware, sourced and shipped under your name.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"IT hardware","title":"Sourced and shipped ","em":"under your name."});
}
