"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides its children on the given pages. Render inside <Suspense> (usePathname in a layout). */
export function HideOn({ paths, children }: { paths: string[]; children: ReactNode }) {
  return paths.includes(usePathname()) ? null : children;
}
