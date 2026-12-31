import { Major_Mono_Display } from "next/font/google";

// No adjusted fallback: stretching Arial to a monospace display face's metrics distorts it.
export const brandFont = Major_Mono_Display({ variable: "--font-brand-face", weight: "400", subsets: ["latin"], adjustFontFallback: false });
