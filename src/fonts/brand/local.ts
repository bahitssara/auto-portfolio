import localFont from "next/font/local";

// No adjusted fallback: stretching Arial to a monospace display face's metrics distorts it.
export const brandFont = localFont({ src: "../local/brand.ttf", variable: "--font-brand-face", weight: "400", adjustFontFallback: false });
