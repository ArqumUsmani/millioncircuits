"use client";

import { useId, useState, type ChangeEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { site } from "@/data/site";
import { cn } from "@/lib/cn";
import { setLabelBrand, useLabelBrand } from "@/lib/store";
import { PackingSlip } from "./PackingSlip";
import { ShippingLabel } from "./ShippingLabel";

const OURS = site.name;
const OUR_MARK = "/brand/logo-mark.png";
const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

/**
 * The white-label label maker. It starts as a Million Circuits parcel; as the
 * visitor types their company name (and optionally adds a logo), the label
 * and packing slip rewrite with their brand and Million Circuits disappears
 * from them. The logo is read in the browser and never uploaded. The name is
 * kept for this tab only, so the home teaser and the Dropshipping page agree.
 *
 * variant "teaser": name field and label only (home page).
 */
export function LabelMaker({ variant = "full" }: { variant?: "full" | "teaser" }) {
  const id = useId();
  const typed = useLabelBrand();
  const [logo, setLogo] = useState<string | null>(null);
  const [logoName, setLogoName] = useState("");
  const [error, setError] = useState("");
  const theirs = typed.trim();
  const brand = theirs || OURS;
  const mark = theirs ? logo : OUR_MARK;
  // Where the sender's name appears: label (sender, packed by) + slip (header, footer).
  const places = variant === "full" ? 4 : 2;
  const ours = theirs ? 0 : places;

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError("Use a PNG, JPG, WebP or SVG file.");
    if (f.size > MAX_BYTES) return setError("Use a file under 2 MB.");
    setError("");
    const r = new FileReader();
    r.onload = () => {
      setLogo(String(r.result));
      setLogoName(f.name);
    };
    r.readAsDataURL(f);
  };

  const controls = (
    <div className="grid min-w-0 content-start gap-8">
      <Field
        id={`${id}-brand`}
        label="Your company name"
        placeholder="e.g. Northwind IT"
        maxLength={40}
        autoComplete="organization"
        value={typed}
        onChange={(e) => setLabelBrand(e.currentTarget.value)}
        help={theirs ? "Your name now; ours nowhere." : "Type it, and watch ours disappear."}
      />
      {variant === "full" && (
        <div className="grid gap-2">
          <p id={`${id}-logo-label`} className="font-mono text-mono-label uppercase text-ash">
            Your logo <span className="text-mono-tag">(optional)</span>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <label className={cn("relative cursor-pointer focus-within:outline-2 focus-within:outline-offset-[3px] focus-within:outline-signal", "rounded-full")}>
              <input
                type="file"
                accept={TYPES.join(",")}
                onChange={onFile}
                aria-labelledby={`${id}-logo-label ${id}-logo-btn`}
                aria-describedby={`${id}-logo-help`}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span id={`${id}-logo-btn`} aria-hidden className="pill-12 pill-border inline-flex items-center border-mist font-mono text-mono-label uppercase text-ink">
                {logo ? "Replace logo" : "Add logo"}
              </span>
            </label>
            {logo && (
              <Button
                icon={null}
                onClick={() => {
                  setLogo(null);
                  setLogoName("");
                }}
              >
                Remove
              </Button>
            )}
          </div>
          {error ? (
            <p id={`${id}-logo-help`} className="flex gap-2 text-body-s text-ink">
              <span aria-hidden className="font-mono text-signal">
                !
              </span>
              {error}
            </p>
          ) : (
            <p id={`${id}-logo-help`} className="text-body-s text-ash">
              {logoName ? `${logoName}. ` : ""}PNG, JPG, WebP or SVG, under 2 MB. It stays in your browser.
            </p>
          )}
        </div>
      )}
      <p aria-live="polite" className="font-mono text-mono-label uppercase text-ash">
        {OURS} on this parcel: <span className={cn("tabular-nums", ours ? "text-ink" : "text-signal")}>{ours}</span>
        <span className="sr-only">{ours ? " mentions" : " mentions. The parcel is yours."}</span>
      </p>
    </div>
  );

  if (variant === "teaser")
    return (
      <div className="grid gap-8 [&>*]:min-w-0">
        {controls}
        <div key={theirs ? "theirs" : "ours"} className="label-swap">
          <ShippingLabel brand={brand} logo={mark} />
        </div>
      </div>
    );

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-8 [&>*]:min-w-0">
      <div className="lg:col-span-4">{controls}</div>
      <div className="grid gap-8 md:grid-cols-2 lg:col-span-8 [&>*]:min-w-0">
        <div key={theirs ? "l-theirs" : "l-ours"} className="label-swap">
          <ShippingLabel brand={brand} logo={mark} />
        </div>
        <div key={theirs ? "s-theirs" : "s-ours"} className="label-swap">
          <PackingSlip brand={brand} logo={mark} />
        </div>
      </div>
    </div>
  );
}
