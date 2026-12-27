"use client";

import { Check, Heart, ShoppingBag, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonClass, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { cart, useWishlist, wishlist, type ShopItem } from "@/lib/shop-store";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  item,
  quantity = 1,
  variant = "dark",
  size = "md",
  className,
  label = "Add to cart",
  compact = false,
}: {
  item: ShopItem;
  quantity?: number;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  label?: string;
  compact?: boolean;
}) {
  const [added, setAdded] = useState(false);
  if (item.stock <= 0) {
    return (
      <button type="button" disabled className={buttonClass({ variant: "outline", size, className: cn("w-full", className) })}>
        Out of stock
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        cart.add(item, quantity);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      className={buttonClass({ variant, size, className: cn("w-full", className) })}
    >
      {added ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
      {compact ? (added ? "Added" : "Add") : added ? "Added to cart" : label}
    </button>
  );
}

export function BuyNowButton({ item, quantity = 1, className }: { item: ShopItem; quantity?: number; className?: string }) {
  const router = useRouter();
  if (item.stock <= 0) return null;
  return (
    <button
      type="button"
      onClick={() => {
        cart.add(item, quantity);
        router.push("/checkout");
      }}
      className={buttonClass({ variant: "accent", size: "lg", className: cn("w-full", className) })}
    >
      <Zap className="size-4" aria-hidden="true" />
      Buy now
    </button>
  );
}

export function WishlistButton({ item, className, withLabel = false }: { item: ShopItem; className?: string; withLabel?: boolean }) {
  const items = useWishlist();
  const saved = items.some((i) => i.productId === item.productId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        wishlist.toggle(item);
      }}
      className={cn(
        "flex items-center justify-center gap-2 transition-colors",
        withLabel
          ? buttonClass({ variant: "outline", size: "lg" })
          : "size-9 rounded-full bg-white/95 text-slate-500 shadow-sm ring-1 ring-slate-200 hover:text-red-500",
        saved && "text-red-500",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", saved && "fill-current")} aria-hidden="true" />
      {withLabel && (saved ? "Saved" : "Wishlist")}
    </button>
  );
}
