import type { Product, ProductImage } from "@prisma/client";
import Link from "next/link";

import { ProductCard } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";

type FeaturedProductsProps = {
  products: Array<Product & { images: ProductImage[] }>;
};

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary">
            Featured Sarees
          </p>
          <h2 className="mt-3 font-heading text-4xl leading-tight text-foreground sm:text-5xl">
            Woven for keepsake moments
          </h2>
        </div>
        <Link className={buttonVariants({ variant: "outline" })} href="/sarees">
          View all sarees
        </Link>
      </div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product, index) => (
          <ProductCard delay={index * 0.08} key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
