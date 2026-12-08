// Slides for the homepage hero (components/home/HeroSlider.tsx).
// Images live in public/hero/: transparent PNG -> `npm run images:optimize` -> reference the .webp here.
// All hero images are 1536 x 1024 px (3:2). If you add one with a different size, update HERO_IMAGE_SIZE
// or give it the same size, so next/image reserves the right space (no layout shift).

export const HERO_IMAGE_SIZE = { width: 1536, height: 1024 } as const;

export interface HeroSlide {
  id: string;
  /** Pill above the heading (shown uppercase); also names the slide's dot button. */
  badge: string;
  /** First heading line (dark navy). */
  headingLine1: string;
  /** Start of the second line, in orange with a swoosh underline. */
  highlightWord: string;
  /** Rest of the second line (dark navy). Start it with a space, e.g. " Prices!". */
  headingEnd: string;
  /** One sentence, max ~2 lines. */
  description: string;
  ctaText: string;
  ctaHref: string;
  /** Public path of the image, e.g. "/hero/hero-laptops-glow.webp". */
  image: string;
  imageAlt: string;
}

export const heroSlides: HeroSlide[] = [
  {
    id: "business",
    badge: "Business & Office Laptops",
    headingLine1: "Tested Laptops at",
    highlightWord: "Unbeatable",
    headingEnd: " Prices!",
    description: "Dell, HP, Lenovo and MacBook — new, used and refurbished, with shop warranty.",
    ctaText: "Shop Laptops",
    ctaHref: "/products",
    image: "/hero/hero-laptops-glow.webp",
    imageAlt: "Silver and space-grey laptops with glowing keyboards",
  },
  {
    id: "gaming",
    badge: "Gaming Laptops",
    headingLine1: "Gaming Laptops",
    highlightWord: "Built",
    headingEnd: " to Win!",
    description: "RTX graphics, high-refresh screens and RGB keyboards — tested for heat and performance.",
    ctaText: "Shop Gaming Laptops",
    ctaHref: "/products?category=gaming-laptops",
    image: "/hero/hero-hp-acer-green.webp",
    imageAlt: "HP laptop and Acer laptop with a green-lit gaming keyboard",
  },
  {
    id: "macbook-pro",
    badge: "Apple MacBook Pro",
    headingLine1: "MacBook Pro for",
    highlightWord: "Creators",
    headingEnd: " & Pros",
    description: "M-series power for editing, design and development — new and used, with shop warranty.",
    ctaText: "Shop MacBook Pro",
    ctaHref: "/products?brand=Apple&search=Pro",
    image: "/hero/hero-macbook-pro.webp",
    imageAlt: "Space Grey MacBook Pro laptops, front and back",
  },
  {
    id: "hp-acer-deals",
    badge: "HP & Acer Deals",
    headingLine1: "Everyday Laptops",
    highlightWord: "Smart",
    headingEnd: " Prices!",
    description: "HP and Acer laptops for work and study — checked in-store, cash on delivery across Pakistan.",
    ctaText: "See the Deals",
    ctaHref: "/products",
    image: "/hero/hero-hp-acer.webp",
    imageAlt: "HP and Acer laptops with backlit keyboards",
  },
];
