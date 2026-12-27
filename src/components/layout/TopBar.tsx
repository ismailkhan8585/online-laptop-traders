import { BadgeCheck, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { topBarLinks } from "@/lib/site";
import { DeliveryPromise } from "./DeliveryPromise";

const highlights = [
  { icon: BadgeCheck, text: "Every laptop tested before sale" },
  { icon: Truck, text: <DeliveryPromise /> },
  { icon: ShieldCheck, text: "Shop warranty included" },
];

/** Desktop top bar (lg and up). Phones and tablets show the rotating messages in <MobileHeader /> instead. */
export function TopBar() {
  return (
    <div className="hidden border-b border-white/5 bg-[#060f26] text-[12.5px] text-slate-300 lg:block">
      <Container className="flex h-9 items-center justify-between gap-4">
        <ul className="flex min-w-0 items-center gap-5">
          {highlights.map(({ icon: Icon, text }, i) => (
            <li key={i} className={i === 2 ? "hidden items-center gap-1.5 xl:flex" : "flex items-center gap-1.5 truncate"}>
              <Icon className="size-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
        <nav aria-label="Shop information" className="shrink-0">
          <ul className="flex items-center gap-4 xl:gap-5">
            {topBarLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </div>
  );
}
