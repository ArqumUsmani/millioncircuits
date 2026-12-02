import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

// Tag (control-sm 32): a fact. Status (control-xs 24): IN STOCK, NEW, REFURBISHED.
// Notice: a leading dot concentric with the round end (--pill-icon = dot size).
// Never coloured by category: signal means current, pressed or primary.

type TagProps = { children: ReactNode; className?: string; plain?: boolean };

export function Tag({ children, className, plain }: TagProps) {
  return (
    <span
      className={cn(
        "pill-8 inline-flex items-center whitespace-nowrap font-mono text-mono-tag uppercase text-graphite",
        plain ? "bg-paper" : "pill-border border-mist bg-fog",
        className,
      )}
    >
      {children}
    </span>
  );
}

type StatusProps = { children: ReactNode; tone?: "current" | "muted"; dot?: boolean; className?: string };

/** Status pill, 24px. `dot` puts a 6px dot in the round end (e.g. IN STOCK). */
export function Status({ children, tone = "muted", dot, className }: StatusProps) {
  return (
    <span
      className={cn(
        "pill-6 inline-flex items-center gap-2 whitespace-nowrap font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.1em]",
        tone === "current" ? "bg-signal text-on-signal" : "pill-border border-mist text-ash",
        dot && "pill-icon-start [--pill-icon:6px]",
        className,
      )}
    >
      {dot && <span aria-hidden className={cn("size-1.5 flex-none rounded-full", tone === "current" ? "bg-on-signal" : "bg-signal")} />}
      {children}
    </span>
  );
}

type ChipProps = { pressed?: boolean; children: ReactNode; count?: number } & Omit<ComponentPropsWithoutRef<"button">, "children">;

/** Filter / choice chip, 40px. Pressed fills signal. */
export function Chip({ pressed, children, count, className, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "pill-10 pill-border inline-flex items-center gap-2 whitespace-nowrap font-mono text-mono-label uppercase transition-colors duration-300",
        pressed ? "border-signal bg-signal text-on-signal" : "border-mist text-graphite hover:border-ink hover:text-ink",
        className,
      )}
      {...rest}
    >
      {children}
      {/* Counts read softer than the label (the system's 60% opacity fails 4.5:1, so: ash, or on-signal when pressed). */}
      {count !== undefined && <span className={pressed ? undefined : "text-ash"}>{count}</span>}
    </button>
  );
}
