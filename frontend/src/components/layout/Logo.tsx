import Link from "next/link";
import { cn } from "@/lib/utils";

/** Brand logo: cart-shaped "O" symbol + two-line wordmark. Designed for dark (blue/navy) backgrounds. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Online Laptop Traders - home" className={cn("flex shrink-0 items-center gap-2.5", className)}>
      <svg viewBox="0 0 120 120" className="size-11 shrink-0" aria-hidden="true" focusable="false">
        <path
          d="M12 16 Q12 9 19 9 L27 9 Q33 9 34 15 L44 82 L104 82 Q112 82 112 90 L112 95 Q112 103 104 103 L36 103 Q29 103 28 96 Z"
          fill="#FFFFFF"
        />
        <path d="M23 19 L34 74" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
        <path d="M66 92.5 L88 92.5" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
        <path d="M93.9 41.5 A19 19 0 1 1 82.5 30.2" fill="none" stroke="#F97316" strokeWidth="11" />
        <circle cx="96.5" cy="27.5" r="5.5" fill="#F97316" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[11px] font-semibold tracking-[0.2em] text-white">ONLINE LAPTOP</span>
        <span className="mt-1 text-[22px] font-extrabold tracking-wide text-orange-300">TRADERS</span>
      </span>
    </Link>
  );
}
