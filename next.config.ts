import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The pose files are large and never change inside a version folder.
  headers: async () => [
    {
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
