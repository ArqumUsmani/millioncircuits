import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = { children: ReactNode; className?: string; inner?: string; tone?: "paper" | "fog" } & Omit<
  ComponentPropsWithoutRef<"section">,
  "children" | "className"
>;

/** A page section: white (or the light fog tint), generous rhythm: 96 (mobile) / 160 (desktop). */
export function Section({ children, className, inner, tone = "paper", ...rest }: Props) {
  return (
    <section className={cn("relative overflow-x-clip py-24 text-ink md:py-40", tone === "fog" ? "bg-fog" : "bg-paper", className)} {...rest}>
      <div className={cn("shell", inner)}>{children}</div>
    </section>
  );
}
