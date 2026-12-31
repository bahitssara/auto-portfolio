"use client";

import { Moon01, Sun } from "@untitledui/icons";

/** CSS picks the icon and label from the class on <html>, because the server does not know the visitor's theme. */
export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark-mode");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Storage can be blocked. The choice then lasts until the next full page load.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-tertiary outline-focus-ring hover:bg-primary_hover hover:text-tertiary_hover focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Sun aria-hidden className="hidden size-5 dark:block" />
      <Moon01 aria-hidden className="size-5 dark:hidden" />
      <span className="sr-only">
        <span className="hidden dark:inline">Switch to light mode</span>
        <span className="dark:hidden">Switch to dark mode</span>
      </span>
    </button>
  );
}
