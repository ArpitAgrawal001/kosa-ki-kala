"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { TextilePlaceholder } from "@/components/store/textile-placeholder";

type GalleryImage = {
  url: string;
  altText: string | null;
};

type ProductGalleryProps = {
  images: GalleryImage[];
  productName: string;
};

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
        <TextilePlaceholder />
      </div>
    );
  }

  const activeImage = images[activeIndex];

  function prev() {
    setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  }

  function next() {
    setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main image */}
      <div className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
        <Image
          alt={activeImage.altText ?? productName}
          className="object-cover transition-opacity duration-300"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          src={activeImage.url}
        />

        {/* Prev / Next arrows — only when multiple images */}
        {images.length > 1 && (
          <>
            <button
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2 opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100"
              onClick={prev}
              type="button"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2 opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100"
              onClick={next}
              type="button"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {images.map((_, i) => (
                <button
                  aria-label={`Go to image ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeIndex
                      ? "w-4 bg-foreground"
                      : "w-1.5 bg-foreground/30"
                  }`}
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  type="button"
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail strip — only when 2+ images */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-md border-2 transition ${
                i === activeIndex
                  ? "border-foreground"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
              key={i}
              onClick={() => setActiveIndex(i)}
              type="button"
            >
              <Image
                alt={img.altText ?? `${productName} ${i + 1}`}
                className="object-cover"
                fill
                sizes="64px"
                src={img.url}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
