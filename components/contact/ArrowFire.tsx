import { ARROW_HEAD, ARROW_SHAFT } from "@/components/hero/mark-paths";

/**
 * The logo's rising arrow, fired at a moment of progress (quote sent). The
 * same traced paths as the hero's M mark, cropped to the arrow.
 */
export function ArrowFire({ className }: { className?: string }) {
  return (
    <svg viewBox="76 0 284 215" className={`arrow-fire ${className ?? ""}`} aria-hidden focusable={false}>
      <path className="shaft" d={ARROW_SHAFT} pathLength={1} />
      <path className="head" d={ARROW_HEAD} />
    </svg>
  );
}
