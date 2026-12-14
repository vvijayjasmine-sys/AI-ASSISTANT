import type { NextConfig } from "next";

const isVercel = Boolean(process.env.VERCEL);

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    // On Vercel (and `vercel dev`), top-level vercel.json routes /api/(.*) to the backend service.
    // In standalone local Next.js dev (`npm run dev`), proxy /api/* to the local FastAPI server.
    if (isVercel) {
      return [];
    }
    return [
      {
        source: "/api/v1/:path*",
        destination: "http://127.0.0.1:8000/api/v1/:path*",
      },
      {
        source: "/api/backend/:path*",
        destination: "http://127.0.0.1:8000/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
