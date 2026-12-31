import { BadgeCheck, Headset, ShieldCheck, Truck, type LucideIcon } from "lucide-react";
import { HeroSlider } from "./HeroSlider";

const trustItems: { icon: LucideIcon; title: string; subtitle: string }[] = [
  { icon: ShieldCheck, title: "Shop with Confidence", subtitle: "Genuine Products" },
  { icon: Truck, title: "Fast & Reliable Delivery", subtitle: "Across Pakistan" },
  { icon: BadgeCheck, title: "Official Warranty", subtitle: "On Every Laptop" },
  { icon: Headset, title: "Dedicated Support", subtitle: "Always Here for You" },
];

export function Hero() {
  return (
    <section aria-label="Highlights">
      <h1 className="sr-only">Online Laptop Traders — new, used and refurbished laptops in Pakistan</h1>
      <HeroSlider />
      <TrustStrip />
    </section>
  );
}

/** Fixed (not part of the slides). Pulled up so it overlaps the bottom edge of the hero card. */
function TrustStrip() {
  return (
    <ul
      aria-label="Why shop with us"
      className="relative z-10 mx-3 -mt-10 grid grid-cols-2 gap-y-1 rounded-2xl bg-white/90 p-2 shadow-[0_14px_40px_-14px_rgb(15_23_42/0.25)] ring-1 ring-slate-200/70 backdrop-blur-md sm:mx-6 lg:mx-10 lg:-mt-12 lg:grid-cols-4 lg:divide-x lg:divide-slate-200 lg:p-0"
    >
      {trustItems.map(({ icon: Icon, title, subtitle }) => (
        <li key={title} className="flex min-w-0 items-center gap-2 px-1.5 py-2 sm:gap-3 sm:py-2.5 sm:px-4 lg:px-6 lg:py-5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#2563EB] sm:size-11">
            <Icon className="size-4 sm:size-[22px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs leading-tight font-bold text-[#0B1A3D] sm:text-[15px]">{title}</span>
            <span className="mt-0.5 block text-[11px] leading-tight text-slate-500 sm:leading-normal sm:text-[13px]">{subtitle}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
