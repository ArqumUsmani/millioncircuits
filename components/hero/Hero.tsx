import type { CSSProperties } from "react";
import { Button } from "@/components/Button";
import { Magnetic } from "@/components/Magnetic";
import { site } from "@/data/site";
import { HeroField } from "./HeroField";
import { MarkFigure } from "./MarkFigure";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * The board boots. Dark side, faint PCB grid, the system "sandwich": the name
 * fills the width with the M mark figure between the words, then the role
 * and the actions. Fits one screen. The boot sequence is CSS (globals.css),
 * so it starts at first paint and never waits for JavaScript.
 */
export function Hero() {
  return (
    <section
      data-board="dark"
      data-hero
      aria-labelledby="hero-title"
      className="pcb-grid relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-paper pb-20 pt-32 text-ink"
    >
      <HeroField />
      <div className="shell">
        <div className="hero-shell">
        <h1 id="hero-title" className="hero-name font-display">
          <span className="sr-only">{site.name}</span>
          <span aria-hidden className="grid justify-items-start gap-y-[0.12em] lg:landscape:flex lg:landscape:items-center lg:landscape:justify-between">
            <span className="boot-rise block" style={i(0)}>
              Million
            </span>
            <span className="justify-self-center">
              <MarkFigure />
            </span>
            <span className="boot-rise block" style={i(1)}>
              Circuits
            </span>
          </span>
        </h1>
        </div>

        <div className="mt-8 flex flex-col gap-8 md:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="boot-rise max-w-[28ch] text-body-l text-graphite" style={i(2)}>
            {site.role}
          </p>
          <div className="boot-rise flex flex-wrap gap-4" style={i(3)}>
            <Magnetic>
              <Button href="/products" variant="primary" data-console-open>
                Find a part
              </Button>
            </Magnetic>
            <Button href="/dropshipping">Start dropshipping</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
