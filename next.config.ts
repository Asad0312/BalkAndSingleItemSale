import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Bundle the demo SQLite database with every server function so the site
  // can run on Vercel before a PostgreSQL database is connected.
  outputFileTracingIncludes: {
    "/*": ["./prisma/demo.db"],
  },
};

export default nextConfig;
