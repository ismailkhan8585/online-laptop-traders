// Tiny shared state for the mobile header UI, so separate client components can talk to each other:
// - the hamburger button and the bottom-bar "Categories" item open the drawer (rendered elsewhere in the layout);
// - the bottom-bar "Search" item asks the header to show + focus its search row.
// (No usePathname here: in layouts it needs a <Suspense> boundary. <MobileMenuRouteWatcher /> closes the menu on navigation.)
import { useSyncExternalStore } from "react";

type Listener = () => void;

let menuOpen = false;
const menuListeners = new Set<Listener>();
const searchListeners = new Set<Listener>();

function setMenuOpen(value: boolean) {
  if (menuOpen === value) return;
  menuOpen = value;
  for (const l of menuListeners) l();
}

export const openMobileMenu = () => setMenuOpen(true);
export const closeMobileMenu = () => setMenuOpen(false);

function subscribeMenu(l: Listener) {
  menuListeners.add(l);
  return () => {
    menuListeners.delete(l);
  };
}

export function useMobileMenu() {
  const open = useSyncExternalStore(
    subscribeMenu,
    () => menuOpen,
    () => false,
  );
  return { open, openMenu: openMobileMenu, closeMenu: closeMobileMenu };
}

/** Ask the mobile header to show its search row and focus the input. */
export function requestMobileSearch() {
  for (const l of searchListeners) l();
}

export function onMobileSearchRequest(l: Listener) {
  searchListeners.add(l);
  return () => {
    searchListeners.delete(l);
  };
}
