import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Get a quote from Million Circuits: send the list, we price the lot.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({"index":"01","label":"Get a quote","title":"Send the list. ","em":"We price the lot."});
}
