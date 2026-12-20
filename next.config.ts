import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Keep native/driver packages out of the bundle.
  serverExternalPackages: ["@libsql/client"],
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
