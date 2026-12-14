import type { NextConfig } from "next";
import { BASE_PATH } from "./lib/basePath";

const nextConfig: NextConfig = {
  // Served under a sub-path in production (NEXT_PUBLIC_BASE_PATH); empty locally.
  basePath: BASE_PATH,
  // Markdown copies of the pages: /usd-to-eur.md and /index.md (see app/md/[slug]/route.ts).
  async rewrites() {
    return [{ source: "/:slug([a-z-]+)\\.md", destination: "/md/:slug" }];
  },
};

export default nextConfig;
