// Static site configuration: shop details, navigation, contact links.

export const siteName = "Online Laptop Traders";

/**
 * Shop details: the ONE place to fill them in. Used by the footer (and anywhere else that shows contact info).
 * Leave a value empty ("") to hide that item on the site.
 */
export const shop = {
  name: siteName,
  tagline: "Tested laptops. Honest prices. Real warranty.",
  /** Street address, e.g. "Shop 12, Hafeez Centre, Gulberg III". */
  address: "",
  city: "",
  /** Phone as you want it shown, e.g. "0300 1234567" (the call link is built from the digits). */
  phone: "",
  /** WhatsApp number, digits with country code, e.g. "923001234567". Defaults to NEXT_PUBLIC_WHATSAPP_NUMBER. */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  email: "",
  /** e.g. "Mon-Sat 11:00 am - 9:00 pm" */
  openingHours: "",
  /** Google Maps link to the shop. If empty but an address is set, a Maps search for the address is used. */
  mapsUrl: "",
};

/** Social profile URLs. Empty = icon hidden. */
export const social = {
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
};

/** tel: link for shop.phone (Pakistani 03xx numbers become +923xx), or "" if no phone. */
export function phoneHref(): string {
  const digits = shop.phone.replace(/\D/g, "");
  if (!digits) return "";
  return `tel:+${digits.startsWith("0") ? `92${digits.slice(1)}` : digits}`;
}

/** Google Maps link for the shop, or "" if there is neither a maps link nor an address. */
export function directionsHref(): string {
  if (shop.mapsUrl) return shop.mapsUrl;
  const place = [shop.address, shop.city].filter(Boolean).join(", ");
  return place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name}, ${place}`)}` : "";
}

/** https://wa.me link for shop.whatsapp, with an optional pre-filled message. */
export function whatsappUrl(message?: string): string {
  const number = shop.whatsapp.replace(/\D/g, "");
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface NavCategory extends NavLink {
  /** Sub-links shown in the dropdown. TODO: replace placeholders with real categories from the API. */
  children?: NavLink[];
}

export const categoryNav: NavCategory[] = [
  { label: "Home", href: "/" },
  {
    label: "Laptops",
    href: "/products",
    children: [
      { label: "Dell", href: "/products?brand=Dell" },
      { label: "HP", href: "/products?brand=HP" },
      { label: "Lenovo", href: "/products?brand=Lenovo" },
      { label: "Acer", href: "/products?brand=Acer" },
      { label: "Asus", href: "/products?brand=Asus" },
    ],
  },
  {
    label: "MacBooks",
    href: "/products?brand=Apple",
    children: [
      { label: "MacBook Air", href: "/products?search=MacBook%20Air" },
      { label: "MacBook Pro", href: "/products?search=MacBook%20Pro" },
    ],
  },
  {
    label: "Gaming",
    href: "/products?category=gaming-laptops",
    children: [
      { label: "RTX laptops", href: "/products?search=RTX" },
      { label: "Asus ROG", href: "/products?search=ROG" },
      { label: "Lenovo Legion", href: "/products?search=Legion" },
      { label: "MSI", href: "/products?brand=MSI" },
    ],
  },
  {
    label: "Used & Refurbished",
    href: "/products?condition=USED_A",
    children: [
      { label: "Used - Grade A", href: "/products?condition=USED_A" },
      { label: "Used - Grade B", href: "/products?condition=USED_B" },
      { label: "Refurbished", href: "/products?condition=REFURBISHED" },
    ],
  },
  {
    label: "SSD",
    href: "/products?category=ssd",
    children: [
      { label: "NVMe SSD", href: "/products?category=ssd&search=NVMe" },
      { label: "SATA SSD", href: "/products?category=ssd&search=SATA" },
    ],
  },
  {
    label: "RAM",
    href: "/products?category=ram",
    children: [
      { label: "DDR4 laptop RAM", href: "/products?category=ram&search=DDR4" },
      { label: "DDR5 laptop RAM", href: "/products?category=ram&search=DDR5" },
    ],
  },
  {
    label: "Accessories",
    href: "/products?category=accessories",
    children: [
      { label: "Laptop bags", href: "/products?category=laptop-bags" },
      { label: "Chargers", href: "/products?category=chargers" },
      { label: "Mouse & keyboards", href: "/products?category=accessories&search=mouse" },
    ],
  },
  {
    label: "Monitors",
    href: "/products?category=monitors",
    children: [
      { label: '24" monitors', href: "/products?category=monitors&search=24" },
      { label: '27" monitors', href: "/products?category=monitors&search=27" },
    ],
  },
  {
    label: "Services",
    href: "/repair",
    children: [
      { label: "Laptop repair", href: "/repair" },
      { label: "Track a repair", href: "/repair/track" },
      { label: "Sell your laptop", href: "/sell" },
      { label: "Check warranty", href: "/warranty-check" },
    ],
  },
];

export const topBarLinks: NavLink[] = [
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Warranty policy", href: "/warranty" },
  { label: "Track order", href: "/track-order" },
  { label: "Sell your laptop", href: "/sell" },
  { label: "FAQ", href: "/faq" },
];

/**
 * Checkout settings. Prices are in PKR.
 * deliveryFee is added to orders below freeDeliveryFrom (set deliveryFee to 0 for free delivery everywhere).
 */
export const storeConfig = {
  deliveryFee: 500,
  freeDeliveryFrom: 50000,
  /** Shown at checkout and on the order page when "Bank transfer" is chosen. Empty values are hidden. */
  bank: {
    bankName: "",
    accountTitle: "",
    accountNumber: "",
    iban: "",
  },
};
