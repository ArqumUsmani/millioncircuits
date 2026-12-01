"use client";

import { cn } from "@/lib/cn";
import { setLights, useLights } from "@/lib/store";

/**
 * The board's power switch: turns the board lights (canvas layers and pulses)
 * off and remembers the choice. A 40px chip; the 8px lamp sits concentric
 * with the round end. State is in the label, not only the lamp's colour.
 */
export function PowerSwitch() {
  const on = useLights();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setLights(!on)}
      className="pill-10 pill-border pill-icon-start inline-flex items-center gap-2 border-mist font-mono text-mono-label uppercase text-graphite transition-colors duration-300 [--pill-icon:8px] hover:border-ink hover:text-ink"
    >
      <span
        aria-hidden
        className={cn(
          "size-2 flex-none rounded-full transition-[background-color,box-shadow] duration-300",
          on ? "bg-[var(--art-circuit)] shadow-[0_0_0_4px_var(--signal-soft),0_0_8px_var(--art-glow)]" : "bg-ash",
        )}
      />
      Board lights
      <span aria-hidden className="tabular-nums text-ash">
        {on ? "on" : "off"}
      </span>
    </button>
  );
}
