"use client";

import { Laptop } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

/** Product photo for ProductCard. Shows the laptop placeholder if there is no image or the file fails to load. */
export function ProductCardImage({ src, alt, preload = false }: { src: string | null; alt: string; preload?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className="flex h-full items-center justify-center text-slate-300">
        <Laptop className="size-16" strokeWidth={1.25} aria-hidden="true" />
        <span className="sr-only">No image available</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(min-width: 1280px) 260px, (min-width: 768px) 33vw, 50vw"
      preload={preload}
      onError={() => setFailedSrc(src)}
      // onError is not attached until hydration: catch images that already failed while the page was loading.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
      }}
      className="object-contain p-1 transition-transform duration-500 max-sm:object-bottom sm:p-2 group-hover:scale-[1.06]"
    />
  );
}
