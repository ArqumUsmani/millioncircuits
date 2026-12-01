import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Board = "light" | "dark";

type Props = { board: Board; children: ReactNode; className?: string; inner?: string } & Omit<
  ComponentPropsWithoutRef<"section">,
  "children" | "className"
>;

/**
 * One side of the board. Sections alternate light paper and dark ink; every
 * colour role resolves to the side it is on. Rhythm: 96 (mobile) / 160 (desktop).
 */
export function Section({ board, children, className, inner, ...rest }: Props) {
  return (
    <section data-board={board} className={cn("relative bg-paper py-24 text-ink md:py-40", className)} {...rest}>
      <div className={cn("shell", inner)}>{children}</div>
    </section>
  );
}
