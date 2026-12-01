"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

type ConsoleComp = ComponentType<{ onClose: () => void }>;

/**
 * Opens the part number console: "/" anywhere (unless typing), ⌘K / Ctrl+K,
 * or any [data-console-open] control (the hero's "Find a part", which falls
 * back to /products without JavaScript). The console's code and the
 * catalogue load on first use, not with the page.
 */
export function ConsoleTrigger() {
  const [open, setOpen] = useState(false);
  const [Comp, setComp] = useState<ConsoleComp | null>(null);
  const loading = useRef<Promise<ConsoleComp> | null>(null);

  const load = useCallback(() => {
    loading.current ??= import("./Console").then((m) => {
      setComp(() => m.Console);
      return m.Console;
    });
    return loading.current;
  }, []);

  const show = useCallback(() => {
    load().then(() => setOpen(true));
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (open || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      const typing = t?.closest?.("input, textarea, select, [contenteditable='true']");
      const slash = e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
      const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      if (slash || cmdK) {
        e.preventDefault();
        show();
      }
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-console-open]");
      if (!el || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // Capture phase: claim the click before the link's own (React) handler navigates.
      e.preventDefault();
      e.stopPropagation();
      show();
    };
    // Warm the chunk when someone heads for the button.
    const onIntent = (e: Event) => (e.target as Element | null)?.closest?.("[data-console-open]") && load();
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
    };
  }, [open, show, load]);

  return open && Comp ? <Comp onClose={() => setOpen(false)} /> : null;
}
