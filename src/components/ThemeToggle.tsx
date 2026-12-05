"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { focusRing } from "@/lib/styles";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const base = `inline-flex size-8 items-center justify-center rounded-full text-fg transition-colors hover:bg-secondary ${focusRing}`;

  if (!mounted) {
    return <span aria-hidden className={base} />;
  }

  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      className={base}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
