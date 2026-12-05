"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { ThemeProvider } from "./ThemeProvider";

/**
 * App-wide client providers. `reducedMotion="user"` lets Motion drop transform
 * and layout animations for reduced-motion visitors at animation time, so
 * components can render identical initial styles on server and client.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}
