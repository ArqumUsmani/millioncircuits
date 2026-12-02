import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits: IT hardware sales. The hardware you need, tested and delivered.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"IT hardware sales","title":"The hardware you need, ","em":"tested and delivered."});
}
