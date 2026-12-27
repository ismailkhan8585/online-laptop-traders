"use client";

import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { homeCategories } from "@/lib/categories";
import { cn } from "@/lib/utils";

/** Auto-scroll speed in pixels per frame (~60 frames per second). Raise to go faster. */
const SCROLL_SPEED = 1;

/**
 * "Shop by category" row: circles that scroll right-to-left on their own, all the time (marquee),
 * looping forever. Hovering does NOT pause it; it only pauses while the user drags / swipes and
 * resumes right after. Arrows (md+, on hover) and dots jump, then auto-scroll resumes.
 * With prefers-reduced-motion the auto-scroll plugin is never added: manual swipe/arrows/dots only.
 *
 * @param withImage slugs whose public/categories/<slug>.webp exists (checked on the server); the rest show their icon.
 */
export function CategoryCarousel({ withImage }: { withImage: string[] }) {
  const [autoScroll, setAutoScroll] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAutoScroll(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const plugins = useMemo(
    () =>
      autoScroll
        ? [
            AutoScroll({
              speed: SCROLL_SPEED,
              direction: "forward", // content moves right -> left
              playOnInit: true,
              startDelay: 0, // initial start; after a drag the plugin restarts as soon as it settles
              stopOnInteraction: false, // pauses during drag / swipe only, then resumes
              stopOnMouseEnter: false, // keep moving under the mouse
              stopOnFocusIn: false, // keep moving when a link inside gets keyboard focus
            }),
          ]
        : [],
    [autoScroll],
  );

  const [viewportRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "start", dragFree: true, slidesToScroll: "auto" },
    plugins,
  );

  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(0);
  useEffect(() => {
    if (!emblaApi) return;
    const onInit = () => setPages(emblaApi.scrollSnapList().length);
    const onSelect = () => setPage(emblaApi.selectedScrollSnap());
    onInit();
    onSelect();
    emblaApi.on("reInit", onInit).on("reInit", onSelect).on("select", onSelect);
    return () => {
      emblaApi.off("reInit", onInit).off("reInit", onSelect).off("select", onSelect);
    };
  }, [emblaApi]);

  // Safety net: if auto-scroll is not running when the tab becomes visible again, start it.
  useEffect(() => {
    if (!emblaApi) return;
    const onVisible = () => {
      const plugin = emblaApi.plugins().autoScroll;
      if (document.visibilityState === "visible" && plugin && !plugin.isPlaying()) plugin.play();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [emblaApi]);

  /** Arrows / dots: jump, then auto-scroll restarts once the carousel settles (reset, never stop). */
  const navigate = useCallback(
    (go: () => void) => {
      if (!emblaApi) return;
      const plugin = emblaApi.plugins().autoScroll;
      if (plugin?.isPlaying()) {
        plugin.reset(); // pauses for the jump, restarts on settle
      } else if (plugin) {
        const resume = () => {
          emblaApi.off("settle", resume);
          plugin.play();
        };
        emblaApi.on("settle", resume);
      }
      go();
    },
    [emblaApi],
  );

  const images = useMemo(() => new Set(withImage), [withImage]);

  return (
    <section
      aria-label="Shop by category"
      aria-roledescription="carousel"
      className="group/cats relative"
    >
      <h2 className="sr-only">Shop by category</h2>

      <div ref={viewportRef} className="overflow-hidden">
        <ul className="flex touch-pan-y">
          {homeCategories.map(({ name, slug, href, image, icon: Icon }) => (
            <li
              key={slug}
              className="min-w-0 shrink-0 grow-0 basis-[28.57%] px-1.5 md:basis-1/4 md:px-2 lg:basis-1/6 xl:basis-1/8"
            >
              <Link
                href={href}
                draggable={false}
                className="group/cat flex flex-col items-center gap-2 rounded-xl text-center outline-offset-4 md:gap-3"
              >
                <span
                  className={cn(
                    "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-full bg-linear-to-b from-white to-brand-panel ring-1 ring-slate-200/80 shadow-card",
                    "max-w-[96px] md:max-w-[150px] lg:max-w-[190px]",
                    "transition-shadow duration-300 group-hover/cat:shadow-card-hover group-hover/cat:ring-brand-blue/30",
                  )}
                >
                  {images.has(slug) ? (
                    <Image
                      src={image}
                      alt=""
                      width={600}
                      height={600}
                      // 75% of the circle: ~143px (lg+), ~113px (md), ~72px (mobile)
                      sizes="(min-width: 1024px) 143px, (min-width: 768px) 113px, 72px"
                      className="size-[75%] object-contain transition-transform duration-300 group-hover/cat:scale-[1.08]"
                      draggable={false}
                    />
                  ) : (
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="size-[40%] text-brand-navy transition-transform duration-300 group-hover/cat:scale-[1.08]"
                    />
                  )}
                </span>
                <span className="line-clamp-2 text-[13px] leading-snug font-medium text-brand-navy md:text-base">
                  {name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Arrows: md+ only, fade in on hover/focus */}
      <ArrowButton direction="prev" onClick={() => navigate(() => emblaApi?.scrollPrev())} />
      <ArrowButton direction="next" onClick={() => navigate(() => emblaApi?.scrollNext())} />

      {pages > 1 && (
        <div role="group" aria-label="Choose category page" className="mt-4 flex justify-center gap-0.5">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show category page ${i + 1} of ${pages}`}
              aria-current={i === page}
              onClick={() => navigate(() => emblaApi?.scrollTo(i))}
              className="flex size-6 items-center justify-center"
            >
              <span
                className={cn(
                  "block size-2 rounded-full transition-colors",
                  i === page ? "bg-brand-navy" : "bg-slate-300",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function ArrowButton({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Previous categories" : "Next categories"}
      onClick={onClick}
      className={cn(
        "absolute top-[38%] z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-300 bg-white text-brand-navy shadow-md transition md:flex",
        "hover:border-brand-navy hover:bg-brand-navy hover:text-white",
        "opacity-0 group-hover/cats:opacity-100 focus-visible:opacity-100",
        direction === "prev" ? "left-1" : "right-1",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
