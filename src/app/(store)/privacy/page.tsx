import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/shop/InfoPage";

export const metadata: Metadata = { title: "Privacy policy", description: "How Online Laptop Traders collects and uses your personal information." };

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy policy" subtitle="We only collect what we need to serve you." current="/privacy">
      <h2>Information we collect</h2>
      <ul>
        <li>Your name, mobile number, email and delivery address when you order, create an account or contact us</li>
        <li>Your order history with us</li>
        <li>Your cart and wishlist, stored only in your own browser</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To confirm, deliver and support your orders, warranty claims and repairs</li>
        <li>To reply to your messages</li>
        <li>To keep accurate sales and accounting records</li>
      </ul>
      <p>We never sell your information. We share delivery details only with the courier delivering your order.</p>
      <h2>Cookies</h2>
      <p>
        We use essential cookies to keep you logged in and to show you the orders you placed from your browser. We do not use advertising
        cookies.
      </p>
      <h2>Your choices</h2>
      <p>
        You can update your details from <Link href="/account">your account</Link> at any time, or <Link href="/contact">contact us</Link> to
        ask us to delete your account.
      </p>
    </InfoPage>
  );
}
