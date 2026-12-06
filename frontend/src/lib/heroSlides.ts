// Slides for the homepage hero (components/home/HeroSlider.tsx).
// Images live in public/hero/. Add new photos as transparent PNGs, run `npm run images:optimize`,
// then reference the generated .webp here with its real pixel width/height.

export interface HeroSlide {
  id: string;
  /** Small label above the heading; also names the slide's dot button. */
  label: string;
  heading: string;
  description: string;
  cta: { label: string; href: string };
  image: {
    src: string;
    alt: string;
    /** Real pixel size of the file, so next/image reserves the right aspect ratio. */
    width: number;
    height: number;
    /**
     * Optional size correction so photos with different aspect ratios look equally big in the banner.
     * 1 = the image is exactly as wide as the hero image area (which has a 4:3 shape).
     */
    scale?: number;
  };
}

export const heroSlides: HeroSlide[] = [
  {
    id: "business",
    label: "Business & office laptops",
    heading: "Tested Laptops at Unbeatable Prices!",
    description: "Dell, HP, Lenovo and MacBook — new, used and refurbished, with shop warranty.",
    cta: { label: "Shop Laptops", href: "/products" },
    image: {
      src: "/hero/hero-laptops-glow.webp",
      alt: "Silver and space-grey laptops with glowing keyboards",
      width: 1536,
      height: 1024,
      // 3:2 photo, same correction as the MacBook Pro slide.
      scale: 1.06,
    },
  },
  {
    id: "hp",
    label: "HP Laptops",
    heading: "HP laptops for work and study",
    description: "EliteBook, ProBook and Pavilion — new and used, tested in-store with shop warranty.",
    cta: { label: "Shop HP", href: "/products?brand=HP" },
    image: {
      src: "/hero/hero-hp-acer.webp",
      alt: "HP and Acer laptops with backlit keyboards",
      width: 1536,
      height: 1024,
      scale: 1.06,
    },
  },
  {
    id: "acer",
    label: "Acer Laptops",
    heading: "Acer laptops at great prices",
    description: "Aspire, Swift and Nitro — everyday and gaming laptops, checked before every sale.",
    cta: { label: "Shop Acer", href: "/products?brand=Acer" },
    image: {
      src: "/hero/hero-hp-acer-green.webp",
      alt: "HP laptop and Acer laptop with a green-lit keyboard",
      width: 1536,
      height: 1024,
      scale: 1.06,
    },
  },
  {
    id: "macbook-pro",
    label: "Pro Performance",
    heading: "MacBook Pro for creators and professionals",
    description: "M-series power for editing, design and development — with shop warranty.",
    cta: { label: "Shop MacBook Pro", href: "/products?brand=Apple&search=Pro" },
    image: {
      src: "/hero/hero-macbook-pro.webp",
      alt: "Space Grey MacBook Pro laptops, front and back",
      width: 1536,
      height: 1024,
      // 3:2 photo: at the same width it is ~11% shorter than the 4:3 ones, so enlarge it slightly
      // to give the laptops about the same visual area.
      scale: 1.06,
    },
  },
];
