"use client";

import { BadgeCheck, Megaphone, ShieldCheck, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings-store";
import { cn } from "@/lib/utils";
import { DeliveryPromise } from "./DeliveryPromise";

const baseMessages = [
  { icon: BadgeCheck, text: "Every laptop tested before sale" },
  { icon: Truck, text: <DeliveryPromise /> },
  { icon: ShieldCheck, text: "Warranty on every laptop" },
];
const INTERVAL_MS = 4000;

/** Mobile top bar: one short message at a time, rotating with a fade + slide-up. Static with reduced motion. */
export function TopBarMessages() {
  const { announcement } = useSettings();
  const messages = announcement ? [{ icon: Megaphone, text: announcement }, ...baseMessages] : baseMessages;
  const count = messages.length;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [count]);

  return (
    <div className="relative h-full overflow-hidden">
      {messages.map(({ icon: Icon, text }, i) => {
        const active = i === index;
        const previous = i === (index - 1 + messages.length) % messages.length;
        return (
          <p
            key={i}
            aria-hidden={!active}
            className={cn(
              "absolute inset-0 flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap text-white/90 transition-all duration-500 ease-out motion-reduce:transition-none",
              active ? "translate-y-0 opacity-100" : previous ? "-translate-y-full opacity-0" : "translate-y-full opacity-0",
            )}
          >
            <Icon className="size-3.5 shrink-0 text-orange-300" aria-hidden="true" />
            {text}
          </p>
        );
      })}
    </div>
  );
}
