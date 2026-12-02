"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { sendQuote } from "@/app/contact/actions";
import { Button } from "@/components/Button";
import { Field, Select, TextArea } from "@/components/Field";
import { copyText } from "@/components/products/ProductCard";
import { isTodo, site } from "@/data/site";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";
import {
  TOPICS,
  partLine,
  quoteSchema,
  type QuoteData,
  type QuoteInput,
} from "@/lib/quote-schema";
import { clearQuote, readQuote } from "@/lib/store";
import { ArrowFire } from "./ArrowFire";

type Status = "idle" | "sending" | "sent" | "not-configured" | "failed";

/**
 * One stop on the form's progress spine (Timeline geometry: the 16px dot sits
 * on the spine at x = 8, level with the field's 16px mono label). The dot
 * lights when its field is valid.
 */
function Stop({
  lit,
  children,
  className,
  last,
}: {
  lit: boolean;
  children: ReactNode;
  className?: string;
  last?: boolean;
}) {
  return (
    <div
      data-last-stop={last || undefined}
      className={cn("relative pl-10", className)}
    >
      <span
        aria-hidden
        data-lit={lit || undefined}
        className="absolute left-0 top-0 size-4 rounded-full border-2 border-mist bg-paper transition-colors duration-300 data-[lit]:border-signal data-[lit]:bg-signal"
      />
      {children}
    </div>
  );
}

const emptyLine = { part: "", qty: 1, condition: "any" as const };

function summary(d: QuoteInput) {
  return [
    `Quote request from ${d.name || "[name]"} <${d.email || "[e-mail]"}>${d.company ? `, ${d.company}` : ""}`,
    "",
    ...d.parts.map((p) => `${p.part} × ${p.qty} (${p.condition})`),
    d.notes ? `\nNotes: ${d.notes}` : "",
  ].join("\n");
}

export function QuoteForm() {
  // The page is static (rendered on the server); ?topic= is applied after mount.
  const [topic, setTopic] = useState<QuoteInput["topic"]>("quote");
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);
  const [packet, setPacket] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [spineH, setSpineH] = useState(0);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<QuoteInput, unknown, QuoteData>({
    resolver: zodResolver(quoteSchema),
    mode: "onTouched",
    defaultValues: {
      topic,
      parts: [emptyLine],
      name: "",
      email: "",
      company: "",
      phone: "",
      dropship: topic === "dropshipping",
      notes: "",
      website: "",
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "parts" });
  const v = useWatch({ control }) as QuoteInput;

  // Prefill from the URL's topic and the visitor's quote list (NavBar count, "Add to quote").
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("topic");
    const nextTopic = (TOPICS as readonly string[]).includes(t ?? "") ? (t as QuoteInput["topic"]) : "quote";
    setTopic(nextTopic);
    const items = readQuote();
    reset({
      ...getValues(),
      topic: nextTopic,
      dropship: nextTopic === "dropshipping" || getValues().dropship,
      ...(items.length ? { parts: items.map((i) => ({ part: i.part, qty: i.qty, condition: "any" as const })) } : {}),
    });
  }, [reset, getValues]);

  const ok = (k: "name" | "email") =>
    quoteSchema.shape[k].safeParse(v[k]).success;
  const filled = (k: "company" | "phone" | "notes") =>
    !!v[k]?.trim() && !errors[k];
  const lit = {
    parts:
      !!v.parts?.length && v.parts.every((p) => partLine.safeParse(p).success),
    name: ok("name"),
    email: ok("email"),
    company: filled("company"),
    phone: filled("phone"),
    notes: filled("notes"),
  };

  const onSubmit = async (data: QuoteData) => {
    setStatus("sending");
    const r = await sendQuote(data);
    if (!r.ok)
      return setStatus(
        r.reason === "not-configured" ? "not-configured" : "failed",
      );
    if (!prefersReducedMotion()) {
      setPacket(true);
      await new Promise((res) => setTimeout(res, 750));
    }
    clearQuote();
    setStatus("sent");
  };

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  // The spine runs from the first dot's centre to the last dot's centre.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const measure = () => {
      const last = form.querySelector<HTMLElement>("[data-last-stop]");
      if (last)
        setSpineH(
          last.getBoundingClientRect().top - form.getBoundingClientRect().top,
        );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(form);
    return () => ro.disconnect();
  }, [status]);

  if (status === "sent")
    return (
      <div className="grid justify-items-start gap-6" role="status">
        <ArrowFire className="h-auto w-40" />
        <h2
          ref={doneRef}
          tabIndex={-1}
          className="font-display text-display-m outline-none"
        >
          Sent.{" "}
          <span className="text-signal">We&apos;ll reply with the quote.</span>
        </h2>
        <p className="max-w-measure text-body text-graphite">
          Your list went to our sales inbox, and replies go to{" "}
          {v.email || "your e-mail"}. Your quote list on this site is cleared.
        </p>
        <div className="flex flex-wrap gap-4">
          <Button href="/products">Browse products</Button>
          <Button
            icon={null}
            onClick={() => {
              reset({
                topic,
                parts: [emptyLine],
                name: v.name,
                email: v.email,
                company: v.company,
                phone: v.phone,
                dropship: false,
                notes: "",
                website: "",
              });
              setPacket(false);
              setStatus("idle");
            }}
          >
            Send another
          </Button>
        </div>
      </div>
    );

  const salesEmail = isTodo(site.contact.email) ? null : site.contact.email;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-describedby="form-help"
      className="relative"
    >
      <p id="form-help" className="sr-only">
        Fields marked optional can be left empty. Each completed field lights a
        dot on the progress line.
      </p>
      {/* The progress spine: 1px on x = 8, through the dots' centres. */}
      <div
        aria-hidden
        data-spine
        className="absolute left-[calc(0.5rem-0.5px)] top-2 w-px bg-mist"
        style={{ height: spineH }}
      >
        <span
          className="packet absolute -left-1 top-0 size-2 rounded-full bg-[var(--art-glow)] shadow-[0_0_0_4px_var(--signal-soft),0_0_12px_var(--art-glow)]"
          style={{
            transform: `translateY(${packet ? spineH : 0}px)`,
            opacity: packet ? 1 : 0,
          }}
        />
      </div>

      <div className="grid gap-12">
        <Stop lit>
          <Select id="topic" label="What is this about?" {...register("topic")}>
            <option value="quote">A quote for parts</option>
            <option value="dropshipping">Dropshipping</option>
            <option value="services">Services</option>
          </Select>
        </Stop>

        <Stop lit={lit.parts}>
          <fieldset className="grid gap-4">
            <legend className="mb-2 font-mono text-mono-label uppercase text-ash">
              Part list
            </legend>
            {fields.map((f, i) => {
              const e = errors.parts?.[i];
              return (
                <div
                  key={f.id}
                  className="grid grid-cols-[6rem_minmax(0,1fr)_2.5rem] gap-4 md:grid-cols-[1fr_7rem_11rem_2.5rem]"
                >
                  <Field
                    id={`part-${i}`}
                    label={
                      i === 0 ? "Part number" : `Part number, line ${i + 1}`
                    }
                    hideLabel={i > 0}
                    className="col-span-3 md:col-span-1"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="e.g. C9300-48P"
                    error={e?.part?.message}
                    {...register(`parts.${i}.part`)}
                  />
                  <Field
                    id={`qty-${i}`}
                    label={i === 0 ? "Qty" : `Quantity, line ${i + 1}`}
                    hideLabel={i > 0}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    error={e?.qty?.message}
                    {...register(`parts.${i}.qty`, { valueAsNumber: true })}
                  />
                  <Select
                    id={`cond-${i}`}
                    label={i === 0 ? "Condition" : `Condition, line ${i + 1}`}
                    hideLabel={i > 0}
                    {...register(`parts.${i}.condition`)}
                  >
                    <option value="any">Any</option>
                    <option value="new">New</option>
                    <option value="refurbished">Refurbished</option>
                  </Select>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    disabled={fields.length === 1}
                    aria-label={`Remove line ${i + 1}${v.parts?.[i]?.part ? `, ${v.parts[i].part}` : ""}`}
                    className={cn(
                      "grid size-10 place-items-center justify-self-end rounded-full border border-mist text-ink transition-colors duration-300 hover:border-ink disabled:opacity-50",
                      // Centred on the 56px inputs: label row 16 + 8, then (56 − 40) / 2.
                      i === 0 ? "mt-8" : "mt-2",
                    )}
                  >
                    <svg
                      viewBox="0 0 14 14"
                      width={14}
                      height={14}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.4}
                      strokeLinecap="round"
                      aria-hidden
                    >
                      <path d="m3.5 3.5 7 7m0-7-7 7" />
                    </svg>
                  </button>
                </div>
              );
            })}
            {errors.parts?.root?.message || errors.parts?.message ? (
              <p className="text-body-s text-ink">
                {errors.parts?.root?.message ?? errors.parts?.message}
              </p>
            ) : null}
            <div>
              <Button icon={null} onClick={() => append(emptyLine)}>
                Add a line
              </Button>
            </div>
          </fieldset>
        </Stop>

        <Stop lit={lit.name}>
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
        </Stop>
        <Stop lit={lit.email}>
          <Field
            id="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
        </Stop>
        <Stop lit={lit.company}>
          <Field
            id="company"
            label="Company"
            optional
            autoComplete="organization"
            error={errors.company?.message}
            {...register("company")}
          />
        </Stop>
        <Stop lit={lit.phone}>
          <Field
            id="phone"
            label="Phone"
            optional
            type="tel"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </Stop>

        <Stop lit={!!v.dropship}>
          <label className="flex cursor-pointer items-start gap-4">
            <input
              type="checkbox"
              className="mt-1 size-4 flex-none accent-[var(--signal)]"
              {...register("dropship")}
            />
            <span>
              <span className="block font-mono text-mono-label uppercase text-ash">
                Dropship
              </span>
              <span className="mt-2 block text-body text-ink">
                Ship to my customer under my brand.
              </span>
            </span>
          </label>
        </Stop>

        <Stop lit={lit.notes}>
          <TextArea
            id="notes"
            label="Notes"
            optional
            help="Lead time, delivery country, anything that helps us quote."
            error={errors.notes?.message}
            {...register("notes")}
          />
        </Stop>

        {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
        <div aria-hidden className="sr-only">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <Stop lit={status === "sending"} last>
          <div className="grid justify-items-start gap-6">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending…" : "Send quote request"}
            </Button>
            <div role="alert" className="empty:hidden">
              {(status === "not-configured" || status === "failed") && (
                <div className="card-hairline grid max-w-measure justify-items-start gap-4 p-6">
                  <p className="text-body text-ink">
                    {status === "not-configured"
                      ? "Our quote inbox isn't connected yet, so this wasn't sent. Your list is still here."
                      : "Something went wrong sending this. Your list is still here: try again in a minute."}{" "}
                    {salesEmail ? (
                      <>Or copy it and e-mail {salesEmail}.</>
                    ) : (
                      <>
                        Or copy it and e-mail us. [TODO: sales e-mail address]
                      </>
                    )}
                  </p>
                  <Button
                    icon={null}
                    onClick={async () => {
                      if (await copyText(summary(getValues()))) setCopied(true);
                    }}
                  >
                    {copied ? "Copied" : "Copy request"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Stop>
      </div>
    </form>
  );
}
