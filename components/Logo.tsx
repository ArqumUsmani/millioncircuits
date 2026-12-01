import { cn } from "@/lib/cn";

// The logo is always the supplied PNG, never redrawn (exports: scripts/logo.mjs).
// The full logo is drawn for a light ground: use it on light surfaces only.

/** Full logo (mark + wordmark), light surfaces only. logo@1x.png is 504×113, so ≤ 252px wide is 2x sharp. */
export function Logo({ width = 224, className, eager }: { width?: number; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized exports; the image optimiser would cost 8 KB of JS
    <img
      src="/brand/logo@1x.png"
      srcSet={width > 252 ? "/brand/logo@1x.png 1x, /brand/logo.png 2x" : undefined}
      alt="Million Circuits"
      width={width}
      height={Math.round((width * 225) / 1008)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-auto", className)}
    />
  );
}

/**
 * The M mark on a 32px light disc (control-sm). The disc stays light on both
 * sides of the board, so the mark keeps the ground it was drawn for.
 */
export function LogoDisc({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-8 flex-none place-items-center rounded-full bg-[var(--logo-ground)] ring-1 ring-inset ring-mist", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 44px 2x export */}
      <img src="/brand/logo-mark-44.png" alt="" width={22} height={14} decoding="async" className="h-auto w-[22px]" />
    </span>
  );
}
