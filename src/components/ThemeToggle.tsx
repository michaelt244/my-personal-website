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
  const base = `inline-flex size-9 items-center justify-center rounded-[3px] text-ink transition-colors hover:bg-road ${focusRing}`;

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
