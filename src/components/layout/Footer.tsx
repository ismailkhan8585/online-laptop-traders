import {
  BadgeCheck,
  Banknote,
  Clock,
  HandCoins,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { directionsHref, phoneHref, shop, social, whatsappUrl, type NavLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { FooterAccordion } from "./FooterAccordion";
import { Logo } from "./Logo";
import { FacebookIcon, InstagramIcon, TikTokIcon, YouTubeIcon } from "./SocialIcons";

// ------------------------------------------------------------------------------------------------
// Content. Shop details (address, phone, socials, ...) live in src/lib/site.ts; empty values are hidden.
// ------------------------------------------------------------------------------------------------
const shopLinks: NavLink[] = [
  { label: "All laptops", href: "/products" },
  { label: "MacBooks", href: "/products?brand=Apple" },
  { label: "Gaming laptops", href: "/products?category=gaming-laptops" },
  { label: "Used & refurbished", href: "/products?condition=USED_A" },
  { label: "Accessories", href: "/products?category=accessories" },
];

const helpLinks: NavLink[] = [
  { label: "Warranty policy", href: "/warranty" },
  { label: "Returns & refunds", href: "/returns" },
  { label: "Delivery info", href: "/delivery" },
  { label: "Track order", href: "/track-order" },
  { label: "Repair services", href: "/repair" },
];

const companyLinks: NavLink[] = [
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms & conditions", href: "/terms" },
];

const socialItems: { label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { label: "Facebook", href: social.facebook, icon: FacebookIcon },
  { label: "Instagram", href: social.instagram, icon: InstagramIcon },
  { label: "TikTok", href: social.tiktok, icon: TikTokIcon },
  { label: "YouTube", href: social.youtube, icon: YouTubeIcon },
].filter((s) => s.href);

const trustItems: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BadgeCheck, title: "Tested before sale", text: "Checked by our technicians" },
  { icon: ShieldCheck, title: "Warranty on every laptop", text: "Shop warranty included" },
  { icon: HandCoins, title: "Cash on delivery", text: "Pay when you receive it" },
  { icon: Truck, title: "Nationwide delivery", text: "To every city in Pakistan" },
];

const paymentMethods: { icon: LucideIcon; label: string }[] = [
  { icon: Banknote, label: "Cash on Delivery" },
  { icon: Landmark, label: "Bank Transfer" },
  { icon: Smartphone, label: "JazzCash" },
  { icon: Wallet, label: "Easypaisa" },
];

const WHATSAPP_MESSAGE = "Hi! I'm interested in a laptop.";

// Derived contact links ("" = not set -> hidden).
const tel = phoneHref();
const whatsapp = shop.whatsapp ? whatsappUrl(WHATSAPP_MESSAGE) : "";
const directions = directionsHref();
const fullAddress = [shop.address, shop.city].filter(Boolean).join(", ");
const hasStoreInfo = Boolean(fullAddress || shop.openingHours || shop.phone || shop.email || whatsapp || directions);

// ------------------------------------------------------------------------------------------------
// Footer
// ------------------------------------------------------------------------------------------------
export function Footer() {
  const accordionSections = [
    { title: "Shop", content: <LinkList links={shopLinks} /> },
    { title: "Help", content: <LinkList links={helpLinks} /> },
    { title: "Company", content: <LinkList links={companyLinks} /> },
    ...(hasStoreInfo ? [{ title: "Visit our store", content: <StoreDetails /> }] : []),
  ];

  return (
    // Phones: bottom padding = bottom nav (64px) + safe area + room for the floating WhatsApp button,
    // so nothing in the footer is ever hidden behind them.
    <footer className="mt-auto bg-brand-navy pb-[calc(9rem+env(safe-area-inset-bottom))] text-sm text-slate-300 md:pb-0">
      <div className="mx-auto w-full max-w-[1360px] px-4 md:px-6">
        {/* 1. Top section */}
        <div className="grid gap-8 pt-10 md:grid-cols-3 md:gap-x-8 md:gap-y-10 md:pt-14 lg:grid-cols-[2fr_1fr_1fr_1fr_1.5fr] lg:pt-16">
          <Brand className="md:col-span-3 lg:col-span-1" />

          {/* Phones: quick contact + accordions */}
          <QuickContact className="md:hidden" />
          <FooterAccordion className="md:hidden" sections={accordionSections} />

          {/* Tablet + desktop: link columns + store card */}
          <LinkColumn title="Shop" links={shopLinks} />
          <LinkColumn title="Help" links={helpLinks} />
          <LinkColumn title="Company" links={companyLinks} />
          {hasStoreInfo && <StoreCard className="hidden md:col-span-3 md:block lg:col-span-1" />}
        </div>

        {/* 2. Trust strip */}
        <ul className="mt-8 grid grid-cols-2 gap-3 pb-6 md:mt-14 md:gap-6 md:border-t md:border-white/10 md:pt-6 lg:grid-cols-4">
          {trustItems.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex flex-col gap-2 rounded-xl bg-white/5 p-3 md:flex-row md:items-center md:gap-3 md:bg-transparent md:p-0"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-orange/15 text-brand-orange md:size-10">
                <Icon className="size-[18px] md:size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[13px] leading-snug font-semibold text-white md:text-sm">{title}</span>
                <span className="mt-0.5 block text-xs text-slate-400">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        {/* 3. Payment methods */}
        <div className="flex flex-col items-center gap-3 border-t border-white/10 py-5 md:flex-row md:justify-between">
          <h2 className="text-xs font-semibold tracking-[0.08em] text-slate-400 uppercase">We accept</h2>
          <ul className="flex flex-wrap justify-center gap-2">
            {paymentMethods.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-200"
              >
                <Icon className="size-3.5 text-brand-orange" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Bottom bar */}
        <div className="flex flex-col items-center gap-2 border-t border-white/10 py-5 text-center text-[13px] text-slate-400 md:flex-row md:justify-between md:text-left">
          <p>
            &copy; <CopyrightYear /> {shop.name}. All rights reserved.
          </p>
          <ul className="flex items-center gap-2">
            <li>
              <FooterLink href="/privacy" className="text-slate-400">
                Privacy
              </FooterLink>
            </li>
            <li aria-hidden="true">·</li>
            <li>
              <FooterLink href="/terms" className="text-slate-400">
                Terms
              </FooterLink>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

/**
 * Current year, cached (Cache Components: reading the time during prerender must be inside "use cache").
 * Part of the static page; refreshed at most a day after it changes.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

// ------------------------------------------------------------------------------------------------
// Pieces
// ------------------------------------------------------------------------------------------------
function Brand({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col items-center text-center md:items-start md:text-left", className)}>
      <Logo href="/" theme="light" className="h-auto w-[130px] md:w-[150px]" />
      <p className="mt-4 max-w-xs text-sm text-slate-300">{shop.tagline}</p>
      {socialItems.length > 0 && (
        <ul className="mt-5 flex gap-3">
          {socialItems.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${shop.name} on ${label}`}
                // White icon; on hover the orange circle gets a navy icon (white on orange is too low contrast).
                className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-brand-orange hover:text-brand-navy"
              >
                <Icon className="size-[18px]" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Phones only: Call / WhatsApp / Directions as 3 equal buttons (each hidden if its detail is empty). */
function QuickContact({ className }: { className?: string }) {
  const items = [
    { label: "Call", href: tel, icon: Phone, iconClass: "text-white", external: false },
    { label: "WhatsApp", href: whatsapp, icon: MessageCircle, iconClass: "text-green-400", external: true },
    { label: "Directions", href: directions, icon: Navigation, iconClass: "text-white", external: true },
  ].filter((i) => i.href);
  if (items.length === 0) return null;

  return (
    <ul className={cn("grid gap-3", className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(({ label, href, icon: Icon, iconClass, external }) => (
        <li key={label}>
          <a
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="flex h-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            <Icon className={cn("size-5", iconClass)} aria-hidden="true" />
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function ColumnHeading({ children }: { children: ReactNode }) {
  return <h2 className="text-[13px] font-bold tracking-[0.08em] text-white uppercase">{children}</h2>;
}

/** Tablet + desktop link column. */
function LinkColumn({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <div className="hidden md:block">
      <ColumnHeading>{title}</ColumnHeading>
      <LinkList links={links} className="mt-5" />
    </div>
  );
}

function LinkList({ links, className }: { links: NavLink[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {links.map((link) => (
        <li key={link.href}>
          <FooterLink href={link.href}>{link.label}</FooterLink>
        </li>
      ))}
    </ul>
  );
}

/** Link with hover: white text + a thin orange underline that slides in from the left. */
function FooterLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "relative inline-block py-0.5 text-sm text-slate-300 transition-colors hover:text-white",
        "after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-brand-orange after:transition-transform after:duration-200 hover:after:scale-x-100 motion-reduce:after:transition-none",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** Address / hours / phone / email + WhatsApp and directions buttons (each only if set). */
function StoreDetails() {
  const rows: { icon: LucideIcon; content: ReactNode }[] = [];
  if (fullAddress) rows.push({ icon: MapPin, content: <address className="not-italic">{fullAddress}</address> });
  if (shop.openingHours) rows.push({ icon: Clock, content: shop.openingHours });
  if (shop.phone)
    rows.push({
      icon: Phone,
      content: (
        <a href={tel} className="inline-block py-1 hover:text-white">
          {shop.phone}
        </a>
      ),
    });
  if (shop.email)
    rows.push({
      icon: Mail,
      content: (
        <a href={`mailto:${shop.email}`} className="inline-block py-1 break-all hover:text-white">
          {shop.email}
        </a>
      ),
    });

  return (
    <div>
      {rows.length > 0 && (
        <ul className="space-y-3">
          {rows.map(({ icon: Icon, content }, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-300">
              <Icon className="mt-[3px] size-[18px] shrink-0 text-brand-orange" aria-hidden="true" />
              <span>{content}</span>
            </li>
          ))}
        </ul>
      )}
      {(whatsapp || directions) && (
        <div className={cn("flex flex-wrap gap-2", rows.length > 0 && "mt-5")}>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand-whatsapp-dark px-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-green-800"
            >
              <MessageCircle className="size-[18px]" aria-hidden="true" />
              WhatsApp
            </a>
          )}
          {directions && (
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:border-white/50 hover:bg-white/5"
            >
              <Navigation className="size-[18px]" aria-hidden="true" />
              Get directions
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function StoreCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-white/10 bg-white/5 p-5", className)}>
      <ColumnHeading>Visit our store</ColumnHeading>
      <div className="mt-5">
        <StoreDetails />
      </div>
    </div>
  );
}
