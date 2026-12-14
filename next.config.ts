import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the floating Next.js "N" dev indicator — Lucas
  // records his phone screen for demos and the badge sits
  // over the app (2026-12-12). Dev only; compile/runtime
  // error badges still appear. Production never shows it.
  devIndicators: false,
  // Dev only: Next blocks cross-origin requests to dev assets
  // from any origin except localhost, so opening the dev server
  // from a phone (LAN IP) or a tunnel loads a broken page
  // (Lucas, 2026-12-12 — "entrei pelo celular e nao funcionou
  // pelo ip"). Allow the private LAN ranges and Cloudflare
  // quick-tunnel hosts. Hostnames only, no scheme/port; each
  // "*" is exactly one label. Production is unaffected.
  allowedDevOrigins: [
    "192.168.*.*",
    "10.*.*.*",
    "*.trycloudflare.com",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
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
