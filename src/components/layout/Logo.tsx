import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
// All logo files are generated from public/brand/logo-original.jpg by `npm run logo:build` (scripts/make-logo.mjs).
// Static imports give next/image the real width/height, so the aspect ratio is always correct.
import logoHorizontalLight from "../../../public/brand/logo-horizontal-light.webp";
import logoHorizontal from "../../../public/brand/logo-horizontal.webp";
import logoIcon from "../../../public/brand/logo-icon.webp";
import logoLight from "../../../public/brand/logo-light.webp";
import logo from "../../../public/brand/logo.webp";

type Variant = "full" | "icon";
/** "dark" = navy "ONLINE" (for white backgrounds); "light" = white "ONLINE" (for blue / navy backgrounds). */
type Theme = "dark" | "light";
/** "stacked" = the original layout (icon above text); "horizontal" = icon left, text right (short bars like the header). */
type Layout = "stacked" | "horizontal";

const files: Record<Layout, Record<Theme, StaticImageData>> = {
  stacked: { dark: logo, light: logoLight },
  horizontal: { dark: logoHorizontal, light: logoHorizontalLight },
};

interface LogoProps {
  variant?: Variant;
  theme?: Theme;
  /** Only for variant "full". */
  layout?: Layout;
  /** Wrap the logo in a link (the header passes "/"). */
  href?: string;
  /** Load early: only for the header logo (above the fold on every page). */
  preload?: boolean;
  /** Extra classes for the link (only with href), e.g. padding to enlarge the tap area. */
  linkClassName?: string;
  /** Size: give one side and set the other to auto, e.g. "h-11 w-auto" or "w-[140px] h-auto" (keeps the aspect ratio). */
  className?: string;
}

export function Logo({ variant = "full", theme = "dark", layout = "stacked", href, preload = false, linkClassName, className }: LogoProps) {
  const src = variant === "icon" ? logoIcon : files[layout][theme];
  const image = (
    <Image
      src={src}
      alt="Online Laptop Traders"
      preload={preload}
      // Files are already exported at 2x and losslessly compressed: serve them as they are.
      unoptimized
      className={cn("max-w-none", className)}
    />
  );

  if (!href) return image;
  return (
    <Link href={href} className={cn("inline-flex shrink-0 rounded-sm", linkClassName)}>
      {image}
    </Link>
  );
}
