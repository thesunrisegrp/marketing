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
      // Rings are one category since December 2026.
      { source: "/shop/engagement-rings", destination: "/shop/rings", permanent: true },
      { source: "/shop/wedding-bands", destination: "/shop/rings?type=band", permanent: true },
      { source: "/trade", destination: "/retailers", permanent: true },
      { source: "/trade/:path*", destination: "/retailers/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
