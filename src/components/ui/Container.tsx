import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page content wrapper: max 1360px wide, 16px side padding on phones, 24px above. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1360px] px-4 sm:px-6", className)}>{children}</div>;
}
