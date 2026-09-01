import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The root document reads the locale cookie on each request.
  experimental: {
    // Reference clips go up to 100 MB; the default cuts bodies off at 10 MB.
    // proxy.ts holds every other route to 1 MB.
    proxyClientMaxBodySize: "101mb",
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

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  // Uploads source maps when set; never commit it.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  // Only print source map upload logs in CI.
  silent: !process.env.CI,
});
