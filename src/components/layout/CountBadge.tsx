import { cn } from "@/lib/utils";

/**
 * Small orange count bubble for the top-right corner of an icon (parent must be `relative`).
 * Renders nothing when the count is 0. Decorative: put the count in the link's aria-label too.
 * `ringClassName` matches the background behind the icon so the bubble looks cut out.
 */
export function CountBadge({ count, ringClassName }: { count: number; ringClassName: string }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-orange px-1 text-[11px] leading-none font-bold text-white ring-2",
        ringClassName,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
