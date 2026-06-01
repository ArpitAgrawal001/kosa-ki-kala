import Image from "next/image";
import Link from "next/link";
import type { Product, ProductImage } from "@prisma/client";

import { FadeIn } from "@/components/store/motion";
import { TextilePlaceholder } from "@/components/store/textile-placeholder";
import { formatPrice } from "@/lib/format";

type ProductCardProps = {
  product: Product & {
    images: ProductImage[];
  };
  delay?: number;
};

export function ProductCard({ product, delay = 0 }: ProductCardProps) {
  const image = product.images[0];

  return (
    <FadeIn delay={delay}>
      <Link className="group block" href={`/sarees/${product.slug}`}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
          {image ? (
            <Image
              alt={image.altText ?? product.name}
              className="object-cover transition duration-700 ease-out group-hover:scale-105"
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              src={image.url}
            />
          ) : (
            <TextilePlaceholder />
          )}
          {product.stockQuantity <= 1 ? (
            <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-primary backdrop-blur">
              Last piece
            </span>
          ) : null}
        </div>
        <div className="mt-4">
          <h2 className="font-heading text-2xl leading-tight text-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {product.color || product.fabric || "Handcrafted Kosa silk"}
          </p>
          <p className="mt-2 font-medium text-foreground">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>
    </FadeIn>
  );
}
