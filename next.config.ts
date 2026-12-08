import type { NextConfig } from "next";
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(), geolocation=()" },
];
const OLD_HOST = "digital-rolodexx.vercel.app";
const NEW_URL = "https://try-introdex.vercel.app";
const nextConfig: NextConfig = {
  // Old shared links and QR codes keep working by sending visitors to the new address.
  async redirects() { return [{ source: "/:path*", has: [{ type: "host", value: OLD_HOST }], destination: `${NEW_URL}/:path*`, permanent: false }]; },
  async headers() { return [{ source: "/:path*", headers: securityHeaders }]; }, experimental: { serverActions: { bodySizeLimit: "2mb" } } };
export default nextConfig;
