import { BrandMark } from "./BrandMark";

// A generic packing slip, from the visitor's brand. Like the label, it is a
// real-world object, so it stays white paper with ink type on either side of
// the board. Order details are obviously placeholders.

const LINES = [
  { part: "C9300-48P", desc: "48-port PoE+ switch", qty: 1 },
  { part: "SFP-10G-SR", desc: "10G SR transceiver", qty: 4 },
  { part: "OM4-LC-LC-3M", desc: "OM4 fiber patch, 3 m", qty: 4 },
];

export function PackingSlip({ brand, logo }: { brand: string; logo: string | null }) {
  return (
    <figure className="@container m-0 min-w-0">
      <div aria-hidden className="mx-auto grid aspect-[1/1.41] w-full max-w-[360px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_1fr_auto] border border-[#061a33] bg-white p-4 font-sans @max-[18rem]:p-2 text-[#061a33] shadow-bubble">
        <div className="flex items-center gap-4 border-b border-[#061a33] pb-4">
          <BrandMark brand={brand} logo={logo} />
          <div className="min-w-0 flex-1">
            <p data-brand className="line-clamp-2 break-words font-display text-body font-bold leading-6">
              {brand}
            </p>
            <p className="font-mono text-[10px] uppercase leading-4 tracking-[0.08em]">Packing slip</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 py-4 font-mono text-[10px] uppercase leading-4 tracking-[0.08em]">
          <div>
            <p className="text-[#56677c]">Order</p>
            <p>PO-10482</p>
          </div>
          <div>
            <p className="text-[#56677c]">Ship to</p>
            <p>Alex Rivera, Anytown</p>
          </div>
        </div>
        <table className="w-full self-start border-collapse text-left font-mono text-[10px] uppercase leading-4 tracking-[0.04em]">
          <thead>
            <tr className="border-b border-[#061a33]">
              <th className="py-2 font-medium">Part</th>
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 text-right font-medium">Qty</th>
            </tr>
          </thead>
          <tbody>
            {LINES.map((l) => (
              <tr key={l.part} className="border-b border-[#d5e0ec]">
                <td className="py-2 pe-2">{l.part}</td>
                <td className="py-2 pe-2 normal-case tracking-normal">{l.desc}</td>
                <td className="py-2 text-right">{l.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t border-[#061a33] pt-4 text-body-s">
          Thank you for your order. Questions? Contact <span data-brand className="font-semibold">{brand}</span>.
        </p>
      </div>
      <figcaption className="sr-only">An example packing slip from {brand}.</figcaption>
    </figure>
  );
}
