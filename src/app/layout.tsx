import type { Metadata } from "next";
import { AppRouterProvider } from "@/components/router-provider";
import { bodyFont } from "@/fonts/body";
import { brandFont } from "@/fonts/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Personal portfolio",
};

// Runs before the first paint, so the page never flashes the wrong theme. A saved choice wins, then the device setting,
// then dark. The listeners follow a change to the device setting, or to the choice in another tab.
const themeScript = `(function () {
  var light = matchMedia("(prefers-color-scheme: light)");
  function apply() {
    var saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    var isLight = saved === "light" || (saved !== "dark" && light.matches);
    document.documentElement.classList.toggle("dark-mode", !isLight);
  }
  apply();
  light.addEventListener("change", apply);
  addEventListener("storage", apply);
})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${brandFont.variable} dark-mode scroll-smooth`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-primary text-primary antialiased"><AppRouterProvider>{children}</AppRouterProvider></body>
    </html>
  );
}
