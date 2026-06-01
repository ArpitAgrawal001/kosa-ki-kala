import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { FadeIn } from "@/components/store/motion";
import { TextilePlaceholder } from "@/components/store/textile-placeholder";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getPublishedProductBySlug } from "@/server/queries/product.queries";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    return {
      title: "Saree not found",
    };
  }

  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      product.shortDescription ||
      product.description.slice(0, 150),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const image = product.images[0];

  return (
    <main className="bg-background">
      <section className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-14">
        <FadeIn>
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
            {image ? (
              <Image
                alt={image.altText ?? product.name}
                className="object-cover"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                src={image.url}
              />
            ) : (
              <TextilePlaceholder />
            )}
          </div>
        </FadeIn>
        <div className="flex flex-col justify-center">
          <FadeIn delay={0.08}>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
              {product.category?.name ?? "Kosa Silk Saree"}
            </p>
            <h1 className="mt-4 font-heading text-5xl leading-tight text-foreground sm:text-6xl">
              {product.name}
            </h1>
            <p className="mt-4 text-2xl font-medium text-foreground">
              {formatPrice(product.price)}
            </p>
            {product.shortDescription ? (
              <p className="mt-5 text-base leading-7 text-muted-foreground">
                {product.shortDescription}
              </p>
            ) : null}
          </FadeIn>
          <FadeIn delay={0.16}>
            <div className="mt-8 grid gap-3 border-y border-border py-6 text-sm text-muted-foreground sm:grid-cols-2">
              <p>Stock: {product.stockQuantity} available</p>
              {product.color ? <p>Color: {product.color}</p> : null}
              {product.fabric ? <p>Fabric: {product.fabric}</p> : null}
              {product.occasion ? <p>Occasion: {product.occasion}</p> : null}
              <p>Blouse: {product.blouseIncluded ? "Included" : "Not included"}</p>
            </div>
          </FadeIn>
          <FadeIn delay={0.24}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a className={buttonVariants({ size: "lg" })} href="/cart">
                Add to Cart
              </a>
              <a
                className={buttonVariants({ size: "lg", variant: "outline" })}
                href="/checkout"
              >
                Buy Now
              </a>
            </div>
          </FadeIn>
        </div>
      </section>
      <section className="mx-auto w-full max-w-4xl px-5 pb-16 sm:px-8">
        <FadeIn>
          <h2 className="font-heading text-4xl text-foreground">Details</h2>
          <p className="mt-4 whitespace-pre-line text-base leading-8 text-muted-foreground">
            {product.description}
          </p>
          {product.careInstructions ? (
            <div className="mt-8 rounded-lg border border-border bg-card p-5">
              <h3 className="font-heading text-2xl text-foreground">Care</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {product.careInstructions}
              </p>
            </div>
          ) : null}
        </FadeIn>
      </section>
    </main>
  );
}
