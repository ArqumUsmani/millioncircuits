import type { ReactNode } from "react";
import { Tag } from "./Tag";

type Props = { index: string; title: string; children: ReactNode; tags?: string[] };

/**
 * Hairline Card (system anatomy): fog surface, 1px mist border, radius-xl.
 * Signal mono index → 32 → title-l → 16 → body-s lead → ≥ 32 → tags at the bottom.
 * Padding 24 (phones) / 32. Hover lifts 4px with the border at signal 50%.
 */
export function Card({ index, title, children, tags }: Props) {
  return (
    <article className="card-hairline flex h-full flex-col p-6 transition-[transform,border-color] duration-500 motion-safe:hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--signal)_50%,transparent)] md:p-8">
      <p className="font-mono text-mono-label text-signal">{index}</p>
      <h3 className="mt-8 font-display text-title-l">{title}</h3>
      <p className="mt-4 text-body-s text-graphite">{children}</p>
      {tags && (
        <ul className="mt-auto flex flex-wrap gap-2 pt-8">
          {tags.map((t) => (
            <li key={t}>
              <Tag plain>{t}</Tag>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
