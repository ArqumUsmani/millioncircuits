// A generic 4 × 6 shipping label, sent from the visitor's brand. It names
// no carrier and Million Circuits appears nowhere on it: that is the point
// of a blind dropship. The address and numbers are obviously placeholders.
// Phase 4 makes the brand and logo live (the label maker).

/** Deterministic bars from a string (illustration only, not a scannable code). */
function bars(seed: string, n = 64) {
  let h = 2166136261;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i;
    h = Math.imul(h, 16777619);
    out.push(1 + ((h >>> 0) % 3));
  }
  return out;
}

function Barcode({ value }: { value: string }) {
  let x = 0;
  const rects = bars(value).map((w, i) => {
    const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={48} /> : null;
    x += w;
    return r;
  });
  return (
    <svg viewBox={`0 0 ${x} 48`} preserveAspectRatio="none" className="block h-12 w-full" fill="currentColor">
      {rects}
    </svg>
  );
}

function Matrix({ value }: { value: string }) {
  const b = bars(value, 144);
  return (
    <svg viewBox="0 0 12 12" className="block size-full" fill="currentColor" shapeRendering="crispEdges">
      {b.map((v, i) => (v === 1 || (i % 13 === 0) ? <rect key={i} x={i % 12} y={Math.floor(i / 12)} width={1} height={1} /> : null))}
      <path d="M0 0h3v1H1v2H0zM12 0H9v1h2v2h1zM0 12h3v-1H1V9H0z" />
    </svg>
  );
}

type Props = { brand?: string; logo?: string | null };

export function ShippingLabel({ brand = "Your company", logo = null }: Props) {
  const initials =
    brand
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "YC";
  return (
    <figure className="m-0">
      <div
        aria-hidden
        className="mx-auto grid aspect-[2/3] w-full max-w-[360px] grid-rows-[auto_auto_1fr_auto_auto] border border-[#061a33] bg-white font-sans text-[#061a33] shadow-bubble"
      >
        {/* From */}
        <div className="flex items-center gap-4 border-b border-[#061a33] p-4">
          <div className="grid size-12 flex-none place-items-center overflow-hidden bg-[#061a33] font-display text-body font-bold text-white">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the visitor's own upload (phase 4)
              <img src={logo} alt="" className="size-full bg-white object-contain" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 break-words font-display text-body font-bold leading-6">{brand}</p>
            <p className="font-mono text-[10px] uppercase leading-4 tracking-[0.08em]">Return address on file</p>
          </div>
          <div className="text-right font-mono text-[10px] uppercase leading-4 tracking-[0.08em]">
            <p>Pkg 1 of 1</p>
            <p>4.2 lb</p>
          </div>
        </div>

        {/* Service */}
        <div className="flex items-stretch border-b border-[#061a33]">
          <div className="grid w-16 flex-none place-items-center bg-[#061a33] font-display text-display-m font-bold text-white">G</div>
          <div className="flex flex-1 items-center justify-between gap-4 p-4">
            <p className="font-display text-title font-bold leading-8">Ground</p>
            <div className="size-12 flex-none">
              <Matrix value={brand} />
            </div>
          </div>
        </div>

        {/* Ship to */}
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase leading-4 tracking-[0.08em]">Ship to</p>
          <p className="mt-2 text-body-s font-semibold">Alex Rivera</p>
          <p className="text-body-s">Example Systems Ltd.</p>
          <p className="text-body-s">1200 Sample Avenue, Unit 4</p>
          <p className="text-body-s">Anytown, ST 00000</p>
        </div>

        {/* Tracking */}
        <div className="border-t border-[#061a33] p-4">
          <Barcode value={brand + "trk"} />
          <p className="mt-2 text-center font-mono text-[10px] uppercase leading-4 tracking-[0.16em]">Trk 0000 4821 9930 1176</p>
        </div>

        {/* Reference */}
        <div className="flex justify-between border-t border-[#061a33] px-4 py-2 font-mono text-[10px] uppercase leading-4 tracking-[0.08em]">
          <span>Ref PO-10482</span>
          <span className="truncate pl-4">Packed by {brand}</span>
        </div>
      </div>
      <figcaption className="sr-only">An example shipping label: {brand} is the sender, and the parcel carries no other company&apos;s name.</figcaption>
    </figure>
  );
}
