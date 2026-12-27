import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/shop/InfoPage";

export const metadata: Metadata = { title: "Returns & refunds", description: "How returns, exchanges and refunds work at Online Laptop Traders." };

export default function ReturnsPage() {
  return (
    <InfoPage title="Returns & refunds" subtitle="If something isn't right, we'll make it right." current="/returns">
      <h2>Check your laptop on delivery</h2>
      <p>
        Please check the laptop when you receive it: power it on, check the screen, keyboard, touchpad, ports and charging. If anything is
        wrong or does not match the listing, contact us within <strong>3 days</strong> of delivery.
      </p>
      <h2>When we accept returns</h2>
      <ul>
        <li>The laptop has a fault that was not mentioned in the listing</li>
        <li>The specifications (processor, RAM, storage) do not match the listing</li>
        <li>You received the wrong item</li>
      </ul>
      <p>
        The laptop must be returned in the same condition, with its charger and any accessories. Change-of-mind returns are not accepted for
        laptops that were tested and delivered as described.
      </p>
      <h2>Repair, exchange or refund</h2>
      <ul>
        <li>We first try to fix the problem quickly</li>
        <li>If it can&apos;t be fixed, we exchange the laptop for a similar one</li>
        <li>If no exchange is suitable, we refund the price you paid by bank transfer or cash</li>
      </ul>
      <h2>Cancelling an order</h2>
      <p>
        You can cancel any time before your order is shipped, free of charge. Just message us with your order number. You can check your
        order&apos;s status on the <Link href="/track-order">track order</Link> page.
      </p>
    </InfoPage>
  );
}
