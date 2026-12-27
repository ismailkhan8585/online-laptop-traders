"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { MOBILE_SEARCH_INPUT_ID } from "./mobileIds";
import { onMobileSearchRequest } from "./mobileUi";

/** Below this scroll position the full header (top bar + search) always shows. */
const COLLAPSE_AFTER_PX = 80;
/** Ignore tiny scroll jitter when deciding the direction. */
const DIRECTION_THRESHOLD_PX = 6;

interface Props {
  topBar: ReactNode;
  menuButton: ReactNode;
  logo: ReactNode;
  actions: ReactNode;
  search: ReactNode;
}

/**
 * Mobile header frame (below md). Fixed to the top, with a spacer of the full height in the page flow,
 * so collapsing it never moves the page content.
 * - Near the top: top bar (32) + main row (60) + search row (56).
 * - Scrolling down past 80px: top bar slides away, search row collapses -> only the 60px main row.
 * - Scrolling up: the search row slides back in.
 * Slots are rendered on the server; only this frame is a client component.
 */
export function MobileHeaderShell({ topBar, menuButton, logo, actions, search }: Props) {
  const [atTop, setAtTop] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(true);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      const top = y <= COLLAPSE_AFTER_PX;
      setAtTop(top);
      setScrolled(y > 0);
      // Keep the search row open while someone is typing in it (e.g. the keyboard scrolled the page).
      const typing = document.activeElement?.id === MOBILE_SEARCH_INPUT_ID;
      if (top || typing) {
        setSearchOpen(true);
        lastY = y;
      } else if (Math.abs(dy) >= DIRECTION_THRESHOLD_PX) {
        setSearchOpen(dy < 0);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /** Show the search row and focus the input in the same tap (needed for the phone keyboard to open). */
  const openSearch = useCallback(() => {
    flushSync(() => setSearchOpen(true));
    document.getElementById(MOBILE_SEARCH_INPUT_ID)?.focus({ preventScroll: true });
  }, []);

  useEffect(() => onMobileSearchRequest(openSearch), [openSearch]);

  const showSearchToggle = !searchOpen;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-[translate,box-shadow] duration-200 ease-out motion-reduce:transition-none lg:hidden",
          atTop ? "translate-y-0" : "-translate-y-8",
          scrolled && "shadow-[0_6px_20px_-6px_rgb(15_23_42/0.45)]",
        )}
      >
        <div className="h-8 bg-[#060f26]">{topBar}</div>
        <div className="bg-brand-ink">
          <div className="grid h-[60px] grid-cols-[1fr_auto_1fr] items-center px-4">
            <div className="-ml-2.5 flex items-center gap-1">
              {menuButton}
              <button
                type="button"
                aria-label="Search"
                aria-controls="mobile-search-row"
                aria-expanded={searchOpen}
                tabIndex={showSearchToggle ? 0 : -1}
                aria-hidden={!showSearchToggle}
                onClick={openSearch}
                className={cn(
                  "flex size-11 items-center justify-center rounded-full text-white transition-[opacity,scale] duration-200 hover:bg-white/10 motion-reduce:transition-none",
                  showSearchToggle ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0",
                )}
              >
                <Search className="size-[22px]" aria-hidden="true" />
              </button>
            </div>
            <div className="flex justify-center">{logo}</div>
            <div className="-mr-2.5 flex items-center justify-end gap-1">{actions}</div>
          </div>
          <div
            id="mobile-search-row"
            inert={!searchOpen}
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
              searchOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div className={searchOpen ? "min-h-0" : "min-h-0 overflow-hidden"}>
              <div className="px-4 pb-3">{search}</div>
            </div>
          </div>
        </div>
      </header>
      {/* Takes the header's full height in the page flow (32 + 60 + 56). */}
      <div aria-hidden="true" className="h-[148px] lg:hidden" />
    </>
  );
}
