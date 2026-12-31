import type { NextConfig } from "next";

// Product images live in Cloudflare R2 / Cloudinary. Allow next/image to optimise
// only images under NEXT_PUBLIC_IMAGE_BASE_URL (e.g. https://pub-xxxx.r2.dev).
const imageBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Basic security headers (replaces the `helmet` middleware of the old Express API).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=15552000; includeSubDomains" },
        ],
      },
    ];
  },
  // Pages that were removed from the store: old links and bookmarks still lead somewhere useful.
  async redirects() {
    return [
      { source: "/repair/:path*", destination: "/contact", permanent: false },
      { source: "/sell", destination: "/contact", permanent: false },
    ];
  },
  images: {
    remotePatterns: imageBase ? [new URL(`${imageBase}/**`)] : [],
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
