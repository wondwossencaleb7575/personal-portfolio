import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy — the "without nonces" policy from the Next.js
 * CSP guide. The site is statically generated, so nonces are not possible
 * without giving that up; inline scripts (React Server Component payload)
 * therefore need 'unsafe-inline'. Everything is first-party: no third-party
 * scripts, fonts (self-hosted by next/font), images or connections.
 * 'unsafe-eval' only in development (React Fast Refresh).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'", // the hero eagle's flight footage (public/hero/eagle), same origin only
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Nothing on the site needs these capabilities. (Clipboard write — the
  // copy-email button — is a user-gesture API that this does not affect.)
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  // Only honoured over HTTPS; no `preload` (that is an opt-in decision for the domain owner).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // Defaults plus 480: the Identity portrait renders ~410 px wide on laptops,
    // which otherwise rounds up to the 640 px variant (Lighthouse: ~21 KiB wasted).
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 480],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    // In development the CSP would block Fast Refresh tooling; ship it to production only.
    return isDev ? [] : [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
