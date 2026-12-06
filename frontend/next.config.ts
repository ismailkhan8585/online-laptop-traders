import path from "node:path";
import type { NextConfig } from "next";

// Product images live in Cloudflare R2 / Cloudinary. Allow next/image to optimise
// only images under NEXT_PUBLIC_IMAGE_BASE_URL (e.g. https://pub-xxxx.r2.dev).
const imageBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: imageBase ? [new URL(`${imageBase}/**`)] : [],
  },
  turbopack: {
    // The repo root has its own package-lock.json (for `npm run dev` there); this app's root is frontend/.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
