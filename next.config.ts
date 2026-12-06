import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_HAS_RESUME: existsSync("public/resume.pdf") ? "1" : "" },
  // Logos and the resume rarely change: let browsers and the CDN keep them for a day,
  // and serve a stale copy while revalidating after that.
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [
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
