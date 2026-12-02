import { cn } from "@/lib/cn";

// The logo is always the supplied PNG, never redrawn (exports: scripts/logo.mjs).
// logo@1x.png is 504×113 and logo.png 1008×225 (aspect 4.48).

type Props = { height?: number; width?: number; className?: string; eager?: boolean; nav?: boolean };

/** Full logo (mark + wordmark). Give a height (nav) or a width (footer). */
export function Logo({ height, width, className, eager, nav }: Props) {
  const h = height ?? Math.round(((width ?? 224) * 225) / 1008);
  const w = width ?? Math.round((h * 1008) / 225);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized exports; the image optimiser would cost 8 KB of JS
    <img
      src={nav ? "/brand/logo-nav.png" : "/brand/logo@1x.png"}
      srcSet={!nav && w > 252 ? "/brand/logo@1x.png 1x, /brand/logo.png 2x" : undefined}
      fetchPriority={nav ? "high" : undefined}
      alt="Million Circuits"
      width={w}
      height={h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("block", className)}
      style={{ height: h, width: "auto" }}
    />
  );
}
