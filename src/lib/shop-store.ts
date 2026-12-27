"use client";

// Cart and wishlist, kept in localStorage (no login needed) and shared between all components and tabs.
// Prices stored here are only for display: checkout always uses the current prices from the database.

import { useSyncExternalStore } from "react";
import type { Product } from "@/types";
import { toShopItem, type ShopItem } from "@/components/product/toShopItem";

export { toShopItem, type ShopItem };

export interface CartLine extends ShopItem {
  quantity: number;
}

export const MAX_QTY = 10;

function createStore<T>(key: string) {
  let cache: T[] | null = null;
  const listeners = new Set<() => void>();
  const EMPTY: T[] = [];

  const read = (): T[] => {
    if (cache) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as T[]) : [];
    } catch {
      cache = [];
    }
    return cache;
  };

  const emit = () => listeners.forEach((l) => l());

  const write = (next: T[]) => {
    cache = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage full or disabled: keep in memory */
    }
    emit();
  };

  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        emit();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  const useItems = () => useSyncExternalStore(subscribe, read, () => EMPTY);

  return { read, write, useItems };
}

const cartStore = createStore<CartLine>("olt_cart_v1");
const wishlistStore = createStore<ShopItem>("olt_wishlist_v1");
const compareStore = createStore<ShopItem>("olt_compare_v1");
const recentStore = createStore<ShopItem>("olt_recent_v1");

// ---- Cart ----

export const useCart = cartStore.useItems;

export const cart = {
  add(item: ShopItem, quantity = 1) {
    const lines = cartStore.read();
    const existing = lines.find((l) => l.productId === item.productId);
    const limit = Math.max(1, Math.min(MAX_QTY, item.stock || MAX_QTY));
    if (existing) {
      cartStore.write(
        lines.map((l) => (l.productId === item.productId ? { ...l, ...item, quantity: Math.min(limit, l.quantity + quantity) } : l)),
      );
    } else {
      cartStore.write([...lines, { ...item, quantity: Math.min(limit, quantity) }]);
    }
    notifyCartAdded(item);
  },
  setQuantity(productId: string, quantity: number) {
    cartStore.write(
      cartStore
        .read()
        .map((l) => (l.productId === productId ? { ...l, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : l)),
    );
  },
  remove(productId: string) {
    cartStore.write(cartStore.read().filter((l) => l.productId !== productId));
  },
  clear() {
    cartStore.write([]);
  },
  /** Replace stored prices / stock with fresh data from the server; drop products that no longer exist. */
  refresh(products: Product[]) {
    const fresh = new Map(products.map((p) => [p.id, toShopItem(p)]));
    cartStore.write(
      cartStore
        .read()
        .filter((l) => fresh.has(l.productId))
        .map((l) => ({ ...l, ...fresh.get(l.productId)! })),
    );
  },
};

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}

// ---- Wishlist ----

export const useWishlist = wishlistStore.useItems;

export const wishlist = {
  toggle(item: ShopItem): boolean {
    const items = wishlistStore.read();
    const has = items.some((i) => i.productId === item.productId);
    wishlistStore.write(has ? items.filter((i) => i.productId !== item.productId) : [item, ...items]);
    return !has;
  },
  remove(productId: string) {
    wishlistStore.write(wishlistStore.read().filter((i) => i.productId !== productId));
  },
  refresh(products: Product[]) {
    const fresh = new Map(products.map((p) => [p.id, toShopItem(p)]));
    wishlistStore.write(
      wishlistStore
        .read()
        .filter((i) => fresh.has(i.productId))
        .map((i) => fresh.get(i.productId)!),
    );
  },
};

// ---- Compare ----

export const COMPARE_MAX = 4;
export const useCompare = compareStore.useItems;

export const compare = {
  toggle(item: ShopItem) {
    const items = compareStore.read();
    if (items.some((i) => i.productId === item.productId)) compareStore.write(items.filter((i) => i.productId !== item.productId));
    else if (items.length < COMPARE_MAX) compareStore.write([...items, item]);
  },
};

// ---- Recently viewed ----

export const useRecent = recentStore.useItems;

export const recent = {
  add(item: ShopItem) {
    recentStore.write([item, ...recentStore.read().filter((i) => i.productId !== item.productId)].slice(0, 9));
  },
};

// ---- "Added to cart" toast ----

type AddedListener = (item: ShopItem) => void;
const addedListeners = new Set<AddedListener>();

function notifyCartAdded(item: ShopItem) {
  addedListeners.forEach((l) => l(item));
}

export function onCartAdded(listener: AddedListener) {
  addedListeners.add(listener);
  return () => {
    addedListeners.delete(listener);
  };
}
