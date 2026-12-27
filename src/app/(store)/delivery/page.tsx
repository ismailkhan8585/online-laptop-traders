import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { InfoPage } from "@/components/shop/InfoPage";
import type { StoreSettings } from "@/lib/settings";
import { formatPKR } from "@/lib/utils";
import { getSettings } from "@/server/settings/settings.service";

export const metadata: Metadata = { title: "Delivery information", description: "Nationwide delivery, cash on delivery and delivery charges." };

async function Charges() {
  const s = await getSettings();
  return (
    <>
      <p>{chargeText(s)}</p>
      <h2>Payment options</h2>
      <ul>
        {s.codEnabled && (
          <li>
            <strong>Cash on delivery</strong>: pay the courier when you receive your laptop
          </li>
        )}
        <li>
          <strong>Bank transfer</strong>: transfer the amount to our account and send us the receipt
        </li>
      </ul>
    </>
  );
}

function chargeText(s: StoreSettings) {
  if (s.deliveryFee === 0) return "Delivery is free on all orders.";
  if (s.freeDeliveryFrom === 0) return `There is a flat delivery charge of ${formatPKR(s.deliveryFee)}, shown at checkout.`;
  return (
    <>
      Delivery is <strong>free on orders over {formatPKR(s.freeDeliveryFrom)}</strong>. Smaller orders have a flat delivery charge of{" "}
      {formatPKR(s.deliveryFee)}, shown at checkout.
    </>
  );
}

export default function DeliveryPage() {
  return (
    <InfoPage title="Delivery information" subtitle="Securely packed and delivered to every city in Pakistan." current="/delivery">
      <h2>Where we deliver</h2>
      <p>We deliver to all major cities and most towns in Pakistan through trusted courier services.</p>
      <h2>Delivery time</h2>
      <ul>
        <li>We call you to confirm your order, usually the same day</li>
        <li>Confirmed orders are dispatched within 1 working day</li>
        <li>Delivery usually takes 2 to 5 working days, depending on your city</li>
      </ul>
      <h2>Delivery charges</h2>
      <Suspense fallback={<p>Delivery charges are shown at checkout.</p>}>
        <Charges />
      </Suspense>
      <h2>Tracking your order</h2>
      <p>
        Use the <Link href="/track-order">track order</Link> page with your order number and mobile number, or log in to{" "}
        <Link href="/account">your account</Link> to see all your orders.
      </p>
    </InfoPage>
  );
}
