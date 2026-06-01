import { FeaturedProducts } from "@/components/store/featured-products";
import { HeroSection } from "@/components/store/hero-section";
import { FadeIn } from "@/components/store/motion";
import { getFeaturedProducts } from "@/server/queries/product.queries";

export default async function StoreHomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <main className="bg-background">
      <HeroSection />
      <section className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-16 sm:px-8 md:grid-cols-3 lg:px-12">
        {[
          ["Handwoven", "Each saree is selected for craft, texture, and heirloom quality."],
          ["Limited Pieces", "Small-batch inventory keeps the collection rare and personal."],
          ["Boutique Care", "A calm shopping experience designed around trust and clarity."],
        ].map(([title, description], index) => (
          <FadeIn delay={index * 0.08} key={title}>
            <article className="border-l border-primary/30 pl-5">
              <h2 className="font-heading text-3xl text-foreground">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          </FadeIn>
        ))}
      </section>
      <FeaturedProducts products={featuredProducts} />
    </main>
  );
}
