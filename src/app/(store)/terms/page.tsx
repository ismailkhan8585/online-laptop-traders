import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/shop/InfoPage";

export const metadata: Metadata = { title: "Terms & conditions", description: "Terms for buying from Online Laptop Traders." };

export default function TermsPage() {
  return (
    <InfoPage title="Terms & conditions" subtitle="The simple rules for shopping with us." current="/terms">
      <h2>Prices and availability</h2>
      <p>
        All prices are in Pakistani Rupees (PKR). Prices and stock can change without notice. Your price is confirmed when you place your
        order. Many of our laptops are single units, so a laptop is reserved for you only once your order is placed.
      </p>
      <h2>Orders</h2>
      <p>
        We confirm every order by phone before dispatch. We may cancel an order if we cannot reach you, if the item has a problem found during
        final testing, or if a listing contains an obvious error. If you have already paid, we refund you in full.
      </p>
      <h2>Condition grades</h2>
      <ul>
        <li>
          <strong>New</strong>: unused, box packed
        </li>
        <li>
          <strong>Used, Grade A</strong>: excellent condition with minimal signs of use
        </li>
        <li>
          <strong>Used, Grade B</strong>: fully working with visible cosmetic marks
        </li>
        <li>
          <strong>Refurbished</strong>: professionally restored and re-tested
        </li>
      </ul>
      <h2>Warranty, returns and delivery</h2>
      <p>
        These are covered by our <Link href="/warranty">warranty policy</Link>, <Link href="/returns">returns policy</Link> and{" "}
        <Link href="/delivery">delivery information</Link>.
      </p>
      <h2>Accounts</h2>
      <p>Keep your password private. You are responsible for orders placed from your account.</p>
    </InfoPage>
  );
}
