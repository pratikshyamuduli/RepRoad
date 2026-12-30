import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  headers: async () => [
    {
      // Our pages may only connect to our own server. The MediaPipe library would
      // otherwise send usage figures to Google while the camera counts.
      source: "/:path*",
      headers: [{ key: "Content-Security-Policy", value: "connect-src 'self' blob: data:" }],
    },
    {
      // The pose files are large and never change inside a version folder.
      source: "/mediapipe/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
  // Tailwind compiles through Turbopack, so there is no separate PostCSS setup.
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
