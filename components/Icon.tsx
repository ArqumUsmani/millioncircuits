import { cn } from "@/lib/cn";

// 14×14 grid, 1.4 stroke, round caps and joins, currentColor (system iconography).
// Direction carries meaning: → stays on the site, ↗ leaves it, ↓ downloads.
export type IconName = "arrow" | "external" | "down";

/**
 * Button arrow. Its shaft is a short trace: on hover the shaft redraws and the
 * head slides 2px along it (the button's one flourish).
 */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 14 14",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
    className: cn("flex-none overflow-visible", className),
  };
  if (name === "external")
    return (
      <svg {...common}>
        <path className="icon-trace" pathLength={1} d="M3.5 10.5 10.5 3.5" />
        <path className="icon-head" d="M5 3.5h5.5V9" />
      </svg>
    );
  if (name === "down")
    return (
      <svg {...common}>
        <path className="icon-trace" pathLength={1} d="M7 1.5v10" />
        <path className="icon-head" d="m3 7.5 4 4 4-4" />
      </svg>
    );
  return (
    <svg {...common}>
      <path className="icon-trace" pathLength={1} d="M1.5 7h10" />
      <path className="icon-head" d="m7.5 3 4 4-4 4" />
    </svg>
  );
}
