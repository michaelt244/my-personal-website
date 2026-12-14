import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_HAS_RESUME: existsSync("public/resume.pdf") ? "1" : "" },
  async headers() {
    // Logos and the resume rarely change: let browsers and the CDN keep them for a day,
    // and serve a stale copy while revalidating after that.
    const cache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    // Hardening for every response. The policy leaves scripts alone (Next and the theme switch
    // run small inline scripts) and shuts what the site never uses: framing, plugins, <base>
    // rewrites, outside form posts, and the camera, microphone and location.
    const security = [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
    ];
    return [
      { source: "/:path*", headers: security },
      { source: "/logos/:path*", headers: cache },
      { source: "/resume.pdf", headers: cache },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
