import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppRouterProvider } from "@/components/router-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Personal portfolio",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} dark-mode scroll-smooth`}>
      <body className="min-h-screen bg-primary text-primary antialiased"><AppRouterProvider>{children}</AppRouterProvider></body>
    </html>
  );
}
