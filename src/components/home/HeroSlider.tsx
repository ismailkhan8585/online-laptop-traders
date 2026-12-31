"use client";

import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HERO_IMAGE_SIZE, heroSlides } from "@/lib/heroSlides";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 5000;
/** Minimum horizontal finger travel (px) that counts as a swipe. */
const SWIPE_PX = 40;

const NAVY = "#0B1A3D";
const ORANGE = "#F97316";

/**
 * Homepage hero card + carousel (auto-play, swipe, dots, arrows on hover).
 * - lg+: text left (~50%), laptop on a glowing podium right, abstract shapes top-right.
 * - below lg: text first, image below.
 * - phones: compact, so the heading (sized to stay on two lines), button and laptop all show on the first screen.
 * All slides are stacked in the same grid cell, so the card height never jumps between slides.
 */
export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (paused || heroSlides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % heroSlides.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused, index]);

  const go = (step: number) => setIndex((i) => (i + step + heroSlides.length) % heroSlides.length);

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
        "group/hero relative isolate overflow-hidden rounded-3xl",
        "bg-linear-to-br from-[#E6EFFF] via-[#F3F7FF] to-white",
        "shadow-[0_24px_60px_-28px_rgb(30_64_175/0.35)] ring-1 ring-blue-100",
      )}
    >
      {/* Soft glow + abstract corner shapes (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-blue-200/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-1/4 bottom-0 -z-10 size-80 rounded-full bg-sky-100/70 blur-3xl" />
      <CornerShapes />

      <div className="grid px-5 pt-5 pb-2 sm:gap-6 sm:px-8 sm:pt-9 sm:pb-6 lg:min-h-[500px] lg:grid-cols-2 lg:items-center lg:gap-4 lg:py-12 lg:pr-6 lg:pl-12 xl:pl-14">
        {/* Text: all slides stacked in one grid cell */}
        <div className="relative z-10 grid">
          {heroSlides.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${heroSlides.length}: ${slide.badge}`}
                aria-hidden={!active}
                inert={!active}
                className={cn(
                  "flex flex-col justify-start [grid-area:1/1] sm:justify-center transition-all duration-500 motion-reduce:transition-none",
                  active ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0",
                )}
              >
                {/* Pill badge + thin line */}
                <div className="flex items-center gap-3">
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1E3A8A] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm sm:px-3 sm:py-1.5 sm:text-xs">
                    <ShieldCheck className="size-3.5 sm:size-4" aria-hidden="true" />
                    {slide.badge}
                  </span>
                  <span aria-hidden="true" className="h-px max-w-28 flex-1 bg-linear-to-r max-sm:hidden from-blue-500 to-blue-500/0" />
                </div>

                <h2
                  className="mt-3.5 text-[clamp(24px,calc((100vw-72px)/9.4),40px)] leading-[1.12] font-extrabold sm:mt-5 sm:leading-[1.08] tracking-tight sm:text-[44px] lg:text-[48px] xl:text-[56px]"
                  style={{ color: NAVY }}
                >
                  {slide.headingLine1}
                  <br />
                  <span className="relative inline-block" style={{ color: ORANGE }}>
                    {slide.highlightWord}
                    <Swoosh />
                  </span>
                  {slide.headingEnd}
                </h2>

                <p className="mt-3.5 max-w-[32rem] text-sm leading-snug font-medium text-pretty text-slate-600 sm:mt-5 sm:line-clamp-2 sm:text-lg">
                  {slide.description}
                </p>

                <div className="mt-4 sm:mt-7">
                  <Link
                    href={slide.ctaHref}
                    className={cn(
                      "group/cta inline-flex items-center justify-between gap-3 rounded-full py-1.5 pr-1.5 pl-5 text-[15px] font-bold text-white sm:gap-5 sm:py-2 sm:pr-2 sm:pl-7 sm:text-base",
                      "bg-linear-to-r from-[#0B1A3D] via-[#1E3A8A] to-[#2563EB]",
                      "shadow-[0_12px_30px_-10px_rgb(37_99_235/0.75)] transition duration-300",
                      "hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-10px_rgb(37_99_235/0.85)] motion-reduce:hover:translate-y-0",
                    )}
                  >
                    {slide.ctaText}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white sm:size-10">
                      <ArrowRight
                        className="size-4 transition-transform duration-300 sm:size-5 group-hover/cta:translate-x-0.5"
                        style={{ color: ORANGE }}
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Image on a glowing podium: all slide images stacked in one 3:2 box */}
        <div aria-hidden="true" className="relative mx-auto w-full max-w-[560px] max-sm:mt-5 max-sm:max-w-[400px] sm:z-10 lg:max-w-[600px]">
          <div className="relative aspect-[3/2]">
            <Podium />
            {heroSlides.map((slide, i) => {
              const active = i === index;
              return (
                <div
                  key={slide.id}
                  className={cn(
                    "absolute inset-x-0 bottom-[7%]",
                    active
                      ? "animate-hero-in-sm motion-reduce:animate-none lg:animate-hero-in lg:motion-reduce:animate-none"
                      : "opacity-0 transition-opacity duration-500",
                  )}
                >
                  <div className="lg:animate-hero-float lg:motion-reduce:animate-none">
                    <Image
                      src={slide.image}
                      alt={slide.imageAlt}
                      width={HERO_IMAGE_SIZE.width}
                      height={HERO_IMAGE_SIZE.height}
                      sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, (min-width: 640px) 560px, 92vw"
                      preload={i === 0}
                      className="h-auto w-full drop-shadow-[0_26px_22px_rgb(15_23_42/0.22)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dots + arrows. Bottom padding leaves room for the trust strip that overlaps the card. */}
      {heroSlides.length > 1 && (
        <>
          <div role="group" aria-label="Choose slide" className="relative z-10 flex justify-center gap-0.5 pb-12 sm:pb-14 lg:pb-16">
            {heroSlides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Show slide ${i + 1}: ${slide.badge}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className="flex size-6 items-center justify-center"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all",
                    i === index ? "w-6 bg-[#1E3A8A]" : "w-2 bg-slate-400/70 hover:bg-slate-500 sm:bg-slate-300 sm:hover:bg-slate-400",
                  )}
                />
              </button>
            ))}
          </div>
          <ArrowButton direction="prev" onClick={() => go(-1)} />
          <ArrowButton direction="next" onClick={() => go(1)} />
        </>
      )}
    </div>
  );
}

/** Thin curved orange underline under the highlighted word. */
function Swoosh() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 14"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full lg:-bottom-2.5 lg:h-3.5"
      fill="none"
    >
      <path d="M3 10.5C46 3.5 118 1.5 197 6.5" stroke={ORANGE} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M38 12.5C86 8 138 7.5 176 9.5" stroke={ORANGE} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Glowing round blue platform under the laptops (pure CSS). */
function Podium() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-[9%] bottom-[2%] h-[20%]">
      {/* outer glow */}
      <div className="absolute inset-x-[-6%] inset-y-[-10%] rounded-[50%] bg-blue-500/35 blur-2xl" />
      {/* side of the disc */}
      <div className="absolute inset-x-0 top-[22%] bottom-0 rounded-[50%] bg-linear-to-b from-[#2563EB] to-[#1E3A8A] shadow-[0_16px_34px_-8px_rgb(30_58_138/0.6)]" />
      {/* top surface */}
      <div className="absolute inset-x-0 top-0 h-[78%] rounded-[50%] bg-radial from-white via-[#DBEAFE] to-[#60A5FA] shadow-[0_0_28px_4px_rgb(96_165_250/0.75)]" />
      {/* light ring */}
      <div className="absolute inset-x-[7%] top-[12%] h-[54%] rounded-[50%] border-2 border-white/80 shadow-[0_0_14px_rgb(147_197_253/0.9)]" />
    </div>
  );
}

/** Large diagonal royal-blue / orange shapes in the top-right corner (pure SVG). */
function CornerShapes() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 420"
      preserveAspectRatio="xMaxYMin meet"
      className="pointer-events-none absolute top-0 right-0 -z-10 h-28 w-auto opacity-60 sm:h-56 lg:h-[78%] lg:opacity-100"
    >
      <defs>
        <linearGradient id="hero-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1E40AF" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id="hero-orange" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FDBA74" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
      </defs>
      {/* wide pale band */}
      <polygon points="150,0 260,0 640,380 640,420 590,420" fill="#3B82F6" opacity="0.10" />
      {/* orange stripe */}
      <polygon points="282,0 326,0 640,314 640,358" fill="url(#hero-orange)" />
      {/* big royal-blue corner */}
      <polygon points="360,0 640,0 640,280" fill="url(#hero-blue)" />
      {/* thin highlight stripe inside the blue */}
      <polygon points="452,0 478,0 640,162 640,188" fill="#FFFFFF" opacity="0.22" />
      {/* small orange accent */}
      <polygon points="560,0 640,0 640,80" fill="url(#hero-orange)" opacity="0.9" />
    </svg>
  );
}

/** Prev/next buttons: md+ only, fade in when the hero is hovered or focused. */
function ArrowButton({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Previous slide" : "Next slide"}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0B1A3D] shadow-md ring-1 ring-slate-200 transition md:flex",
        "hover:bg-[#1E3A8A] hover:text-white",
        "opacity-0 group-hover/hero:opacity-100 group-focus-within/hero:opacity-100",
        direction === "prev" ? "left-3" : "right-3",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
