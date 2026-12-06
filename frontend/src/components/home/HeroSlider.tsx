"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { heroSlides } from "@/lib/heroSlides";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 5000;
/** Minimum horizontal finger travel (px) that counts as a swipe. */
const SWIPE_PX = 40;

// Images with a `scale` > 1 are drawn larger than the others. Normalise so the largest one is
// exactly 100% of the image column: nothing can ever grow out of its column towards the text.
const maxScale = Math.max(...heroSlides.map((s) => s.image.scale ?? 1));

/**
 * Homepage hero panel + carousel.
 * Layout and image offsets are controlled by the CSS variables in `.hero-panel` (app/globals.css).
 * - mobile: compact 16:10 card; text (55%) on the left, image absolutely positioned on the right,
 *           dots centred at the bottom, no arrows (swipe instead)
 * - md+:   2-column grid (text | image); the image sits at the bottom-right of its column, fully visible
 */
export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (
      paused ||
      heroSlides.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % heroSlides.length),
      INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, [paused, index]);

  const go = (step: number) =>
    setIndex((i) => (i + step + heroSlides.length) % heroSlides.length);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured laptops"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start || heroSlides.length < 2) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }}
      className={cn(
        "group/hero hero-panel relative grid aspect-[16/10] overflow-hidden rounded-2xl bg-brand-panel",
        "md:aspect-auto md:min-h-[var(--hero-min-h)] md:grid-cols-[var(--hero-text-col)_minmax(0,1fr)] md:gap-x-[var(--hero-gap)]",
      )}
    >
      {/* Text column (+ dots). Mobile: left 50% of the card, above the absolutely positioned image. */}
      <div className="z-10 flex max-w-[50%] flex-col justify-center pt-3 pr-1 pb-7 pl-4 md:relative md:max-w-none md:py-10 md:pr-0 md:pl-8 lg:pl-10 xl:pl-12">
        <div className="grid">
          {heroSlides.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${heroSlides.length}: ${slide.label}`}
                aria-hidden={!active}
                inert={!active}
                className={cn(
                  "[grid-area:1/1] transition-all duration-500 motion-reduce:transition-none",
                  active
                    ? "visible translate-y-0 opacity-100"
                    : "invisible translate-y-2 opacity-0",
                )}
              >
                <p className="text-[11px] font-semibold tracking-wide whitespace-nowrap md:whitespace-normal text-brand-blue uppercase md:text-sm">
                  {slide.label}
                </p>
                <h2 className="mt-1.5 line-clamp-3 text-[clamp(17px,4.9vw,22px)] leading-[1.15] font-extrabold text-brand-navy [text-shadow:0_0_3px_var(--color-brand-panel),0_0_6px_var(--color-brand-panel),0_0_10px_var(--color-brand-panel)] md:mt-3 md:line-clamp-none md:[text-shadow:none] md:text-[32px] md:leading-tight lg:text-[44px] xl:text-[52px] xl:leading-[1.1]">
                  {slide.heading}
                </h2>
                <p className="mt-4 hidden text-slate-700 md:block lg:text-lg">
                  {slide.description}
                </p>
                <Link
                  href={slide.cta.href}
                  className="mt-3 inline-flex h-9 items-center rounded-full whitespace-nowrap bg-brand-navy px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-orange hover:text-brand-navy md:mt-6 md:h-12 md:px-8 md:text-base"
                >
                  {slide.cta.label}
                </Link>
              </div>
            );
          })}
        </div>

        {heroSlides.length > 1 && (
          <div className="absolute inset-x-0 bottom-1.5 flex items-center justify-center gap-3 md:static md:mt-6 md:justify-start">
            <div
              role="group"
              aria-label="Choose slide"
              className="flex gap-0.5 md:-ml-1.5"
            >
              {heroSlides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show slide ${i + 1}: ${slide.label}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className="flex size-6 items-center justify-center"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-all md:h-2",
                      i === index
                        ? "w-4 bg-brand-navy md:w-6"
                        : "w-1.5 bg-slate-400 md:w-2",
                    )}
                  />
                </button>
              ))}
            </div>
            <div className="hidden gap-2 md:flex">
              <ArrowButton direction="prev" onClick={() => go(-1)} />
              <ArrowButton direction="next" onClick={() => go(1)} />
            </div>
          </div>
        )}
      </div>

      {/* Image column: 4:3 box anchored bottom-right inside the inset spacing (see .hero-panel in globals.css).
          Mobile: absolute, right 55% of the card, 3:2 box vertically centred. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 flex w-[55%] items-center justify-end pr-[var(--hero-img-inset-right)] pb-[var(--hero-img-inset-bottom)] md:static md:w-auto md:items-end md:self-stretch"
      >
        <div
          className={cn(
            "relative aspect-[3/2] md:aspect-[4/3]",
            "w-[var(--hero-img-w)] max-w-[var(--hero-img-max-w)]",
            "translate-x-[var(--hero-img-shift-x)] translate-y-[var(--hero-img-shift-y)]",
          )}
        >
          {heroSlides.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={slide.id}
                className={cn(
                  "absolute right-0 bottom-0",
                  active
                    ? "animate-hero-in-sm motion-reduce:animate-none md:animate-hero-in md:motion-reduce:animate-none"
                    : "opacity-0 transition-opacity duration-500",
                )}
                style={{
                  width: `${((slide.image.scale ?? 1) / maxScale) * 100}%`,
                }}
              >
                <div className="md:animate-hero-float md:motion-reduce:animate-none">
                  <Image
                    src={slide.image.src}
                    alt={slide.image.alt}
                    width={slide.image.width}
                    height={slide.image.height}
                    sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 60vw"
                    preload={i === 0}
                    className="h-auto w-full drop-shadow-[0_28px_24px_rgb(15_23_42/0.18)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Prev/next buttons: fade in when the hero is hovered or focused; always visible on touch screens. */
function ArrowButton({
  direction,
  onClick,
}: {
  direction: "prev" | "next";
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Previous slide" : "Next slide"}
      onClick={onClick}
      className={cn(
        "flex size-9 items-center justify-center rounded-full border border-slate-300 bg-white text-brand-navy shadow-sm transition",
        "hover:border-brand-navy hover:bg-brand-navy hover:text-white",
        "opacity-0 group-hover/hero:opacity-100 group-focus-within/hero:opacity-100 [@media(hover:none)]:opacity-100",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
