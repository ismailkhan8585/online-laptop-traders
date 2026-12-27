"use client";

import { useEffect } from "react";
import { cart } from "@/lib/shop-store";

/** Empties the cart once (rendered on the order confirmation page). */
export function ClearCart() {
  useEffect(() => {
    cart.clear();
  }, []);
  return null;
}
