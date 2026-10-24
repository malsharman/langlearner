import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Lets live reload work when the dev server is opened by LAN IP rather than localhost.
  allowedDevOrigins: ["192.168.2.190"],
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
