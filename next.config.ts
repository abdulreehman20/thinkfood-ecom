import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow ngrok (and similar tunnels) to hit HMR /_next/* in development
  allowedDevOrigins: [
    "humility-curvature-wad.ngrok-free.dev",
    "*.ngrok-free.dev",
    "*.ngrok-free.app",
  ],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
