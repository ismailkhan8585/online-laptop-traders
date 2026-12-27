import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/shop/InfoPage";

export const metadata: Metadata = {
  title: "About us",
  description: "Online Laptop Traders sells tested new, used and refurbished laptops with shop warranty, and repairs laptops of every brand.",
};

export default function AboutPage() {
  return (
    <InfoPage title="About us" subtitle="Tested laptops. Honest prices. Real warranty." current="/about">
      <p>
        <strong>Online Laptop Traders</strong> is a laptop shop serving customers all over Pakistan. We sell new, used and refurbished laptops
        from Dell, HP, Lenovo, Apple, Asus, Acer and more, and we repair laptops of every brand in our own workshop.
      </p>
      <h2>Why we started</h2>
      <p>
        Buying a used laptop shouldn&apos;t feel like a gamble. Too many buyers receive machines with hidden faults, weak batteries or fake
        specifications. We built our shop around a simple promise: every laptop is checked by a technician before it is listed, described
        honestly, and backed by our own warranty.
      </p>
      <h2>How we check every laptop</h2>
      <ul>
        <li>Screen: dead pixels, backlight bleed, brightness and hinges</li>
        <li>Keyboard, touchpad, ports, speakers, microphone and webcam</li>
        <li>Battery health and charging</li>
        <li>Wi-Fi, Bluetooth and storage health</li>
        <li>Temperatures under load, with cleaning where needed</li>
      </ul>
      <h2>What you can expect</h2>
      <ul>
        <li>Accurate specs and condition grades on every listing</li>
        <li>Cash on delivery, so you pay when the laptop is in your hands</li>
        <li>
          A written shop warranty (see our <Link href="/warranty">warranty policy</Link>)
        </li>
        <li>After-sales support and repairs from the same team</li>
      </ul>
      <p>
        Have a question or need a recommendation? <Link href="/contact">Contact us</Link>; we&apos;re always happy to help.
      </p>
    </InfoPage>
  );
}
