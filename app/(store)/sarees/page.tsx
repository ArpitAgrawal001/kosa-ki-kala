import { ProductCard } from "@/components/store/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { getPublishedProducts } from "@/server/queries/product.queries";

export const metadata = {
  title: "Kosa Silk Sarees",
  description: "Explore handcrafted Kosa silk sarees from Kosa Ki Kala.",
};

export default async function SareesPage() {
  const products = await getPublishedProducts();

  return (
    <main className="bg-background">
      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
          Collection
        </p>
        <h1 className="mt-4 font-heading text-5xl leading-tight text-foreground sm:text-6xl">
          Kosa silk sarees
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Browse limited pieces selected for elegant drape, authentic texture,
          and festive grace.
        </p>
      </section>
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:px-12">
        {products.length === 0 ? (
          <EmptyState
            description="Published sarees will appear here once they are added from admin."
            title="The collection is being arranged"
          />
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard delay={index * 0.08} key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
