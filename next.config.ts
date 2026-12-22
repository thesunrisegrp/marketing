import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  images: {
    // Photos are served and resized by the Pexels CDN (see src/lib/image-loader.ts).
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Old trading-company page.
      { source: "/sunrise-cares", destination: "/responsibility", permanent: true },
      // The ring designer is off the site for now (Dec 2026); it will return.
      { source: "/ring-builder", destination: "/bespoke", permanent: false },
      { source: "/customise", destination: "/bespoke", permanent: false },
      { source: "/trade", destination: "/retailers", permanent: true },
      { source: "/trade/:path*", destination: "/retailers/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
