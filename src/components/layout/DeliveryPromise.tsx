"use client";

import { useSettings } from "@/lib/settings-store";

/** Top bar text; doesn't promise cash on delivery when it is switched off in Admin -> Settings. */
export function DeliveryPromise() {
  return useSettings().codEnabled ? "Cash on delivery all over Pakistan" : "Delivery all over Pakistan";
}
