"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { RouterProvider } from "react-aria-components";

/**
 * Untitled UI links and buttons with an href render react-aria links, which do a full page load unless told how to
 * navigate. Without this, every one of them reloads the page, which drops any state held in the editor.
 */
export function AppRouterProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  return <RouterProvider navigate={(path) => router.push(path)}>{children}</RouterProvider>;
}
