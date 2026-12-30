import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tailwind compiles through Turbopack, so there is no separate PostCSS setup.
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
