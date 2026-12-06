// Homepage "Shop by category" carousel items (components/home/CategoryCarousel.tsx).
// Each item has its own picture: public/categories/<slug>.webp (600x600, transparent, product centred).
// If a picture file is missing, the carousel shows `icon` in that circle instead.

import {
  Activity,
  Apple,
  Armchair,
  Camera,
  Cpu,
  Drone,
  Fan,
  Gamepad,
  Gamepad2,
  Headset,
  Joystick,
  Keyboard,
  Laptop,
  Mic,
  Tablet,
  Watch,
  type LucideIcon,
} from "lucide-react";

export interface CategoryItem {
  /** Name shown under the circle. */
  name: string;
  /** Also the picture's file name: public/categories/<slug>.webp */
  slug: string;
  href: string;
  /** Public path of the picture. */
  image: string;
  /** Fallback shown while the picture file is missing. */
  icon: LucideIcon;
}

export const homeCategories: CategoryItem[] = [
  { name: "Laptops", slug: "laptops", href: "/products?category=laptops", image: "/categories/laptops.webp", icon: Laptop },
  { name: "MacBooks", slug: "macbooks", href: "/products?brand=Apple", image: "/categories/macbooks.webp", icon: Apple },
  { name: "Gaming Laptops", slug: "gaming-laptops", href: "/products?category=gaming-laptops", image: "/categories/gaming-laptops.webp", icon: Gamepad2 },
  { name: "Cooling Pads", slug: "cooling-pads", href: "/products?category=cooling-pads", image: "/categories/cooling-pads.webp", icon: Fan },
  { name: "Processors", slug: "processors", href: "/products?category=processors", image: "/categories/processors.webp", icon: Cpu },
  { name: "Tablets & iPads", slug: "tablets", href: "/products?category=tablets", image: "/categories/tablets.webp", icon: Tablet },
  { name: "Cameras", slug: "cameras", href: "/products?category=cameras", image: "/categories/cameras.webp", icon: Camera },
  { name: "Drones", slug: "drones", href: "/products?category=drones", image: "/categories/drones.webp", icon: Drone },
  { name: "Headsets", slug: "headsets", href: "/products?category=headsets", image: "/categories/headsets.webp", icon: Headset },
  { name: "Microphones", slug: "microphones", href: "/products?category=microphones", image: "/categories/microphones.webp", icon: Mic },
  { name: "Gaming Chairs", slug: "gaming-chairs", href: "/products?category=gaming-chairs", image: "/categories/gaming-chairs.webp", icon: Armchair },
  { name: "PlayStation", slug: "playstation", href: "/products?category=playstation", image: "/categories/playstation.webp", icon: Gamepad },
  { name: "Xbox", slug: "xbox", href: "/products?category=xbox", image: "/categories/xbox.webp", icon: Joystick },
  { name: "Smart Watches", slug: "smart-watches", href: "/products?category=smart-watches", image: "/categories/smart-watches.webp", icon: Watch },
  { name: "Classic Smartwatches", slug: "classic-smartwatches", href: "/products?category=classic-smartwatches", image: "/categories/classic-smartwatches.webp", icon: Watch },
  { name: "Fitness Bands", slug: "fitness-bands", href: "/products?category=fitness-bands", image: "/categories/fitness-bands.webp", icon: Activity },
  { name: "Keyboards", slug: "keyboards", href: "/products?category=keyboards", image: "/categories/keyboards.webp", icon: Keyboard },
];
