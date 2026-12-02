import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

// Pill Button (system anatomy). One primary per view; verb-first mono label;
// one 14px icon after the label, centred in the round end by geometry:
// text side (h − 16)/2 + r(1 − π/4), icon side (h − 14)/2. Never padded by hand.
type Variant = "primary" | "ghost";
type Size = "md" | "lg" | "xl"; // control-lg 48 · control-xl 56 · control-2xl 64

const SIZE: Record<Size, string> = {
  md: "pill-12",
  lg: "pill-14",
  xl: "pill-14 md:pill-16",
};

const VARIANT: Record<Variant, string> = {
  primary: "glow-hover bg-signal text-on-signal hover:bg-ink",
  ghost: "pill-border border-mist text-ink hover:border-ink hover:bg-ink hover:text-paper",
};

export function buttonClass(variant: Variant = "ghost", size: Size = "md", icon = true) {
  return cn(
    "group/btn press inline-flex select-none items-center gap-2 whitespace-nowrap font-mono text-mono-label uppercase",
    "transition-[background-color,color,border-color,transform] duration-300",
    "disabled:pointer-events-none disabled:opacity-50",
    SIZE[size],
    icon && "pill-icon-end [--pill-icon:14px]",
    VARIANT[variant],
  );
}

type Common = { variant?: Variant; size?: Size; icon?: IconName | null; children: ReactNode; className?: string };

type AsLink = Common & { href: string; external?: boolean } & Omit<ComponentPropsWithoutRef<"a">, "href" | "children" | "className">;
type AsButton = Common & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">;

export function Button(props: AsLink | AsButton) {
  const { variant = "ghost", size = "md", icon = "arrow", children, className, ...rest } = props;
  const cls = cn(buttonClass(variant, size, !!icon), className);
  const inner = (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} className="btn-icon" />}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    const { href, external, ...a } = rest as AsLink;
    if (external)
      return (
        <a href={href} className={cls} target="_blank" rel="noreferrer" {...a}>
          {inner}
        </a>
      );
    // The quote form carries the form libraries (~45 KB): it loads on click,
    // not as a background prefetch from every page that links to it.
    return (
      <Link href={href} className={cls} prefetch={href.startsWith("/contact") ? false : undefined} {...a}>
        {inner}
      </Link>
    );
  }
  const b = rest as Omit<AsButton, keyof Common>;
  return (
    <button type="button" className={cls} {...b}>
      {inner}
    </button>
  );
}
