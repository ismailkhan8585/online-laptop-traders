import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page content wrapper: max 1360px wide, 24px side padding. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1360px] px-6", className)}>{children}</div>;
}
