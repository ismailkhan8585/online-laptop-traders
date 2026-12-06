// Static site configuration: navigation, contact links.

export const siteName = "Online Laptop Traders";

/** https://wa.me link for the shop number in NEXT_PUBLIC_WHATSAPP_NUMBER, with an optional pre-filled message. */
export function whatsappUrl(message?: string): string {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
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
    href: "/products?search=gaming",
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
  { label: "Repair Services", href: "/repair" },
];

export const topBarLinks: NavLink[] = [
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Warranty policy", href: "/warranty" },
  { label: "Track order", href: "/track-order" },
];
