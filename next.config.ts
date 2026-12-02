import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The catalogue was retired (we sell by quote, not from a shop): old links land on the home page.
  async redirects() {
    return [{ source: "/products", destination: "/", permanent: false }];
  },
  experimental: {
    optimizePackageImports: ["motion"],
  },
};

export default nextConfig;
