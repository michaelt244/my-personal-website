"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { profile } from "@/data/portfolio";
import { HAS_RESUME } from "@/lib/resume";
import { focusRing, secondaryButton } from "@/lib/styles";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#recognition", label: "Recognition" },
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
    <header className="sticky top-0 z-50 border-b border-line bg-ground">
      <nav
        ref={navRef}
        aria-label="Primary"
        onBlur={onBlur}
        className="relative mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        <a
          href="#top"
          className={`font-label text-[15px] font-semibold uppercase tracking-[0.12em] text-ink ${focusRing}`}
        >
          Michael Tiburcio
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className={`text-[15px] text-ink-2 transition-colors hover:text-ink ${focusRing}`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {HAS_RESUME && (
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              className={`${secondaryButton} h-9 px-3.5`}
            >
              Resume<span className="sr-only"> (opens in new tab)</span>
            </a>
          )}
          <ThemeToggle />
          <button
            ref={toggleRef}
            type="button"
            className={`inline-flex size-9 items-center justify-center rounded-[3px] text-ink hover:bg-road md:hidden ${focusRing}`}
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
            className="absolute inset-x-0 top-full flex flex-col border-b border-line bg-ground px-5 pb-3 shadow-[0_12px_24px_-16px_rgb(20_33_61/0.35)] md:hidden"
          >
            {links.map((l) => (
              <li key={l.href} className="border-t border-line first:border-t-0">
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block py-3 text-base text-ink ${focusRing}`}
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
