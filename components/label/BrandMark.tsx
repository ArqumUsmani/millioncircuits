/** The sender's mark on a label or slip: their uploaded logo, or their initials on an ink square. */
export function BrandMark({ brand, logo }: { brand: string; logo: string | null }) {
  const initials =
    brand
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "YC";
  return (
    <div className="grid size-12 flex-none place-items-center overflow-hidden bg-[#061a33] font-display text-body font-bold text-white">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- the visitor's own file, read locally (never uploaded) or the supplied mark
        <img src={logo} alt="" className="size-full bg-white object-contain p-1" />
      ) : (
        initials
      )}
    </div>
  );
}
