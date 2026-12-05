"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { profile } from "@/data/portfolio";
import { focusRing } from "@/lib/styles";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // While the mobile menu is open: Escape closes it and hands focus back to the
  // toggle (so focus never drops to <body>); a press outside the nav closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Tabbing out of the nav closes the menu. A null relatedTarget (focus moving
  // to nothing, e.g. a click on plain page content) is left to the pointer handler.
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Node | null;
    if (open && next && !e.currentTarget.contains(next)) setOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        ref={navRef}
        aria-label="Primary"
        onBlur={onBlur}
        className="relative flex w-full max-w-3xl items-center justify-between gap-4 rounded-full border border-border bg-card/70 py-2 pl-5 pr-2 shadow-sm backdrop-blur-md"
      >
        <a href="#about" className={`rounded-full font-display text-base font-bold text-fg ${focusRing}`}>
          michael<span className="text-emerald">.</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className={`rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:text-fg ${focusRing}`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-full bg-fg px-4 py-1.5 text-sm font-medium text-bg transition-opacity hover:opacity-85 ${focusRing}`}
          >
            Resume<span className="sr-only"> (opens in new tab)</span>
          </a>
          <ThemeToggle />
          <button
            ref={toggleRef}
            type="button"
            className={`inline-flex size-8 items-center justify-center rounded-full text-fg transition-colors hover:bg-secondary md:hidden ${focusRing}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>

        {open && (
          <ul
            id="mobile-menu"
            className="absolute inset-x-0 top-full mt-2 flex flex-col rounded-3xl border border-border bg-card p-2 shadow-sm md:hidden"
          >
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-2xl px-4 py-2.5 text-sm text-fg hover:bg-secondary ${focusRing}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
