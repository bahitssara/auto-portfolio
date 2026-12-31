import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
// The list next/font/google itself validates against. Next does not export it, so check this path when upgrading.
import googleFonts from "next/dist/compiled/@next/font/dist/google/font-data.json";

// Each font comes from src/fonts/local/<role>.ttf, else this family on Google Fonts, else Inter. next/font fetches
// and resolves every loader it can see, so the choice is an import alias rather than a condition in the code.
const fontAliases = Object.fromEntries(
  Object.entries({ body: "Urbanist", brand: "Major Mono Display" }).flatMap(([role, family]) => {
    const loader = existsSync(path.join(__dirname, "src/fonts/local", `${role}.ttf`))
      ? "local"
      : family in googleFonts
        ? family.toLowerCase().replaceAll(" ", "-")
        : null;
    return loader ? [[`@/fonts/${role}`, `./src/fonts/${role}/${loader}.ts`]] : [];
  }),
);

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Keep native/driver packages out of the bundle.
  serverExternalPackages: ["@libsql/client"],
  turbopack: { root: path.resolve(__dirname), resolveAlias: fontAliases },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
