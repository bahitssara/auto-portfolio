import { Inter } from "next/font/google";

// The last resort. next.config.ts swaps this module for ./local or the Google family when either is available.
export const brandFont = Inter({ variable: "--font-brand-face", subsets: ["latin"] });
