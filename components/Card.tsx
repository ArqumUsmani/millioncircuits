import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = { title: string; children: ReactNode; index?: string; className?: string };

/**
 * Card (system anatomy, minimal): fog surface, 1px mist hairline, radius-xl.
 * Optional signal mono index, then the title and a short lead.
 * Padding 24 (phones) / 32. Hover: the border goes to signal at 50%.
 */
export function Card({ title, children, index, className }: Props) {
  return (
    <article
      className={cn(
        "card-hairline flex h-full flex-col p-6 transition-[border-color] duration-500 hover:border-[color-mix(in_srgb,var(--signal)_50%,transparent)] md:p-8",
        className,
      )}
    >
      {index && <p className="mb-8 font-mono text-mono-label text-signal">{index}</p>}
      <h3 className="font-display text-title">{title}</h3>
      <p className="mt-4 text-body-s text-graphite">{children}</p>
    </article>
  );
}
