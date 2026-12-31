// The policy limits framing, <base> and form targets. It leaves scripts alone:
// Next.js inlines its page data and Cloudflare rewrites script tags, so a
// script policy would need 'unsafe-inline' and protect nothing.
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  // A page older than this is rebuilt before it is sent, never shown stale.
  expireTime: 900,
  // Rebuilt pages stay in memory. The image build runs the tests, and a page
  // rendered under a test clock must never end up in the deployed build.
  experimental: { isrFlushToDisk: false },
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
