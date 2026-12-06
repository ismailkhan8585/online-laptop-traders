import Link from "next/link";
import { Container } from "@/components/ui/Container";
import type { NavLink } from "@/lib/site";
import { Logo } from "./Logo";

const shopLinks: NavLink[] = [
  { label: "All laptops", href: "/products" },
  { label: "MacBooks", href: "/products?brand=Apple" },
  { label: "Gaming laptops", href: "/products?search=gaming" },
  { label: "Used & refurbished", href: "/products?condition=USED_A" },
  { label: "Accessories", href: "/products?category=accessories" },
  { label: "Repair services", href: "/repair" },
];

const helpLinks: NavLink[] = [
  { label: "Warranty policy", href: "/warranty" },
  { label: "Returns & refunds", href: "/returns" },
  { label: "Delivery info", href: "/delivery" },
  { label: "Track order", href: "/track-order" },
];

// TODO: real social profile URLs
const socialLinks: NavLink[] = [
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "TikTok", href: "https://www.tiktok.com/" },
  { label: "YouTube", href: "https://www.youtube.com/" },
];

function LinkColumn({ title, links, external }: { title: string; links: NavLink[]; external?: boolean }) {
  return (
    <div>
      <h2 className="text-sm font-semibold tracking-wide text-white uppercase">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            {external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-orange-300">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="transition-colors hover:text-orange-300">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-brand-navy text-sm text-slate-300">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          {/* TODO: replace placeholders with the real shop details */}
          <address className="mt-5 space-y-2 not-italic">
            <p>[Shop address]</p>
            <p>[Phone / WhatsApp]</p>
            <p>[Opening hours]</p>
          </address>
        </div>
        <LinkColumn title="Shop" links={shopLinks} />
        <LinkColumn title="Help" links={helpLinks} />
        <LinkColumn title="Follow us" links={socialLinks} external />
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-5 text-xs text-slate-400">
          &copy; Online Laptop Traders. All prices in PKR.
        </Container>
      </div>
    </footer>
  );
}
