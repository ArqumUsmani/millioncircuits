import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
  Field (system anatomy). 56px tall: a 28px line, (56 − 28 − 2)/2 = 13px
  padding and a 1px border each side; 16px horizontal padding. Mono label
  8px above, help or error 8px below. Border line-strong (≥ 3:1), ink on
  focus, plus the focus ring. Errors say what to do, sit under the field,
  are tied to it with aria-describedby, and never rely on colour alone.
*/

export const fieldInput = cn(
  "block w-full rounded-none border border-line-strong bg-paper px-4 text-body text-ink",
  "py-[calc((3.5rem-1.75rem-2px)/2)] placeholder:text-ash",
  "transition-colors duration-150 focus:border-ink",
  "aria-[invalid=true]:border-ink",
);

type Common = { id: string; label: ReactNode; help?: ReactNode; error?: string; optional?: boolean; className?: string; hideLabel?: boolean };

function Shell({ id, label, help, error, optional, className, hideLabel, children }: Common & { children: ReactNode }) {
  return (
    <div className={cn("relative grid gap-2", className)}>
      <label htmlFor={id} className={cn("flex items-baseline justify-between gap-4 font-mono text-mono-label uppercase text-ash", hideLabel && "sr-only")}>
        <span>{label}</span>
        {optional && <span className="text-mono-tag">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex gap-2 text-body-s text-ink">
          <span aria-hidden className="font-mono text-signal">
            !
          </span>
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="text-body-s text-ash">
          {help}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (id: string, error?: string, help?: ReactNode) => (error ? `${id}-error` : help ? `${id}-help` : undefined);

export function Field({ id, label, help, error, optional, className, hideLabel, ...input }: Common & Omit<ComponentPropsWithRef<"input">, "id">) {
  return (
    <Shell id={id} label={label} help={help} error={error} optional={optional} className={className} hideLabel={hideLabel}>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, help)} className={fieldInput} {...input} />
    </Shell>
  );
}

export function TextArea({ id, label, help, error, optional, className, hideLabel, ...input }: Common & Omit<ComponentPropsWithRef<"textarea">, "id">) {
  return (
    <Shell id={id} label={label} help={help} error={error} optional={optional} className={className} hideLabel={hideLabel}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, help)}
        className={cn(fieldInput, "min-h-32 resize-y")}
        {...input}
      />
    </Shell>
  );
}

export function Select({
  id,
  label,
  help,
  error,
  optional,
  className,
  hideLabel,
  children,
  ...input
}: Common & Omit<ComponentPropsWithRef<"select">, "id">) {
  return (
    <Shell id={id} label={label} help={help} error={error} optional={optional} className={className} hideLabel={hideLabel}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, help)}
          className={cn(fieldInput, "appearance-none pe-10")}
          {...input}
        >
          {children}
        </select>
        <svg aria-hidden viewBox="0 0 14 14" className="pointer-events-none absolute right-4 top-1/2 size-3.5 -translate-y-1/2 text-ash" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 5.5 4 4 4-4" />
        </svg>
      </div>
    </Shell>
  );
}
