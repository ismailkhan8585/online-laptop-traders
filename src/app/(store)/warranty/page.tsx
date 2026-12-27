import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/shop/InfoPage";

export const metadata: Metadata = { title: "Warranty policy", description: "What our shop warranty covers and how to make a claim." };

export default function WarrantyPage() {
  return (
    <InfoPage title="Warranty policy" subtitle="Every laptop we sell is covered by our shop warranty." current="/warranty">
      <h2>Warranty period</h2>
      <p>
        The warranty period depends on the laptop and is shown on your invoice. New laptops also carry any manufacturer warranty that comes
        with them. The warranty starts on the day you receive your laptop.
      </p>
      <h2>What is covered</h2>
      <ul>
        <li>Hardware faults that appear during normal use, such as motherboard, RAM, storage, display or keyboard failures</li>
        <li>Repair or replacement of the faulty part, at our discretion</li>
        <li>If a repair is not possible, a replacement laptop of equal value or a refund</li>
      </ul>
      <h2>What is not covered</h2>
      <ul>
        <li>Physical damage: drops, cracks, bent frames or broken hinges caused by use</li>
        <li>Liquid damage or damage from power surges</li>
        <li>Software problems, viruses and data loss</li>
        <li>Batteries and chargers, beyond 7 days from delivery (normal wear)</li>
        <li>Laptops opened or repaired by anyone other than our technicians, or with removed or damaged warranty stickers</li>
      </ul>
      <h2>How to make a claim</h2>
      <ul>
        <li>Contact us with your order number and a short description or video of the problem</li>
        <li>Bring the laptop to our store, or send it to us securely packed</li>
        <li>We diagnose it and tell you what is covered before any work starts</li>
      </ul>
      <p>
        Please back up your data before handing in a laptop. Questions? <Link href="/contact">Contact us</Link>.
      </p>
    </InfoPage>
  );
}
