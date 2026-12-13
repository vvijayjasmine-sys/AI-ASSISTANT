import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: "/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
