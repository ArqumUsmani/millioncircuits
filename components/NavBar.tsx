"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/motion";
import { quoteCount, useQuote } from "@/lib/store";
import { buttonClass } from "./Button";
import { Icon } from "./Icon";
import { LogoDisc } from "./Logo";
import type { Board } from "./Section";

/*
  Floating pill NavBar (system anatomy).
  Geometry: 48px control + 8px gaps top/bottom/end + 2 × 1px border = 66px bar.
  The 32px logo disc sits concentric at the start: (66 − 32)/2 − 1 = 16px.
  It sits 16px from the viewport edge on phones, 24px from tablet up.
  The bar takes the side of the board it is floating over (light or dark).
*/

const NAV_Y = 49; // vertical centre of the bar on phones (16 + 66/2); inside the bar at every size

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function NavBar() {
  const pathname = usePathname();
  const items = useQuote();
  const count = quoteCount(items);

  const [condensed, setCondensed] = useState(false);
  const [board, setBoard] = useState<Board>("light");
  const [heroVisible, setHeroVisible] = useState(false);
  const [open, setOpen] = useState(false);

  /* Scroll state: condensed after the first few pixels; board = section under the bar. */
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setCondensed(window.scrollY > 8);
      let side: Board = "light";
      for (const el of document.querySelectorAll<HTMLElement>("main [data-board], body > footer[data-board]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= NAV_Y && r.bottom > NAV_Y) side = el.dataset.board as Board;
      }
      setBoard(side);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  /* The primary appears only once the hero has scrolled away (one primary per view). */
  useEffect(() => {
    const hero = document.querySelector("[data-hero], [data-page-hero]");
    if (!hero) {
      setHeroVisible(false);
      return;
    }
    const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, [pathname]);

  /* Mobile menu: everything outside the header and the menu goes inert. */
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);
  useEffect(() => {
    const outside = document.querySelectorAll<HTMLElement>("#board, body > footer");
    outside.forEach((el) => (el.inert = open));
    lockScroll(open);
    if (open) menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      outside.forEach((el) => (el.inert = false));
      lockScroll(false);
    };
  }, [open, close]);
  useEffect(() => close(false), [pathname, close]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && close(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [close]);

  /* Active link: one fog pill that slides between links. */
  const linksRef = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const active = site.nav.find((n) => pathname === n.href || pathname.startsWith(n.href + "/"));
  useIsoLayoutEffect(() => {
    const ul = linksRef.current;
    const measure = () => {
      const a = ul?.querySelector<HTMLElement>('[aria-current="page"]');
      setPill(a && ul ? { x: a.offsetLeft, w: a.offsetWidth } : null);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pathname]);

  const side: Board = open ? "light" : board;
  // The contact page is the quote form: its submit is the primary there.
  const showQuote = !heroVisible && pathname !== "/contact";
  const quoteLabel = count > 0 ? `Get a quote, ${count} item${count === 1 ? "" : "s"} in your list` : "Get a quote";

  return (
    <>
      <header data-board={side} className="pointer-events-none fixed inset-x-4 top-4 z-50 md:inset-x-6 md:top-6">
        <nav
          aria-label="Main"
          className={cn(
            "chrome-glass pointer-events-auto mx-auto grid h-[calc(3rem+1rem+2px)] max-w-page grid-cols-[1fr_auto] items-center gap-6 rounded-full border p-2 ps-4 lg:grid-cols-[1fr_auto_1fr]",
            "transition-[background-color,border-color,box-shadow] duration-300",
            condensed || open
              ? "border-mist bg-paper/75 shadow-float backdrop-blur-xl backdrop-saturate-150"
              : "border-transparent bg-transparent shadow-none",
          )}
        >
          <Link href="/" className="flex min-w-0 items-center gap-2 justify-self-start rounded-full" aria-label="Million Circuits, home">
            <LogoDisc />
            <span
              className={cn(
                "truncate font-display text-body font-semibold tracking-[-0.01em] transition-opacity duration-300",
                condensed && !open && "opacity-0",
              )}
            >
              {site.name}
            </span>
          </Link>

          <ul ref={linksRef} className="relative hidden items-center gap-1 lg:flex">
            {pill && (
              <li
                aria-hidden
                className="absolute left-0 top-0 h-8 rounded-full bg-fog transition-[transform,width] duration-300"
                style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
              />
            )}
            {site.nav.map((n) => {
              const isActive = n === active;
              return (
                <li key={n.href} className="relative">
                  <Link
                    href={n.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "pill-8 inline-flex items-center font-mono text-mono-label uppercase transition-colors duration-300",
                      isActive ? "text-ink" : "text-graphite hover:bg-fog hover:text-ink",
                    )}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-self-end">
            <Link
              href="/contact"
              prefetch={false}
              aria-label={quoteLabel}
              tabIndex={showQuote ? undefined : -1}
              aria-hidden={showQuote ? undefined : true}
              className={cn(
                buttonClass("primary", "md"),
                "max-lg:hidden", // a variant, so it always beats the button's own inline-flex
                showQuote ? "visible opacity-100" : "invisible translate-y-1 opacity-0",
                "transition-[opacity,transform,visibility,background-color] duration-300",
              )}
            >
              <span>
                Get a quote{count > 0 && <span className="tabular-nums"> ({count})</span>}
              </span>
              <Icon name="arrow" className="btn-icon" />
            </Link>

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => (open ? close() : setOpen(true))}
              className="pill-12 grid place-items-center bg-ink font-mono text-mono-label uppercase text-paper lg:hidden"
            >
              {/* Both labels share one cell, so Menu and Close are the same box on the same pixel. */}
              <span className={cn("col-start-1 row-start-1", open && "invisible")} aria-hidden={open}>
                Menu
              </span>
              <span className={cn("col-start-1 row-start-1", !open && "invisible")} aria-hidden={!open}>
                Close
              </span>
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menuRef}
        id="site-menu"
        data-board="light"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-paper pb-12 pt-32 text-ink lg:hidden"
      >
        <div className="shell">
          <ul className="grid gap-2">
            {site.nav.map((n, i) => (
              <li key={n.href} className="menu-item" style={{ animationDelay: `${i * 60}ms` }}>
                <Link
                  href={n.href}
                  aria-current={n === active ? "page" : undefined}
                  className="flex items-baseline gap-4 py-2 font-display text-display-m aria-[current=page]:text-signal"
                >
                  <span className="font-mono text-mono-label text-ash">{String(i + 1).padStart(2, "0")}</span>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="menu-item mt-12" style={{ animationDelay: `${site.nav.length * 60}ms` }}>
            <Link href="/contact" prefetch={false} aria-label={quoteLabel} className={buttonClass("primary", "lg")}>
              <span>
                Get a quote{count > 0 && <span className="tabular-nums"> ({count})</span>}
              </span>
              <Icon name="arrow" className="btn-icon" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
