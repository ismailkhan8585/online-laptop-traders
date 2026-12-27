"use client";

import { Laptop } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface GalleryImage {
  src: string;
  alt: string;
}

/** Main product photo with clickable thumbnails. */
export function ProductGallery({ images, badge }: { images: GalleryImage[]; badge?: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-linear-to-br from-brand-card via-white to-brand-panel sm:aspect-[5/4]">
        {current ? (
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            fill
            preload
            sizes="(min-width: 1024px) 600px, 100vw"
            className="animate-fade-up object-contain p-8 motion-reduce:animate-none sm:p-12"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            <Laptop className="size-28" strokeWidth={1} aria-hidden="true" />
            <span className="sr-only">No image available</span>
          </div>
        )}
        {badge && <div className="absolute top-4 left-4">{badge}</div>}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {images.map((img, i) => (
            <li key={img.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block size-20 overflow-hidden rounded-xl border-2 bg-brand-card transition-colors",
                  i === active ? "border-brand-blue" : "border-transparent hover:border-slate-300",
                )}
              >
                <Image src={img.src} alt="" fill sizes="80px" className="object-contain p-2" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
