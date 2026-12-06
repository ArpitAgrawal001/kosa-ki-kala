import Image from "next/image";
import Link from "next/link";
import { Edit, Plus } from "lucide-react";

import { AdminHeader } from "@/components/admin/admin-header";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { TextilePlaceholder } from "@/components/store/textile-placeholder";
import { getAdminProducts } from "@/server/queries/product.queries";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <>
      <AdminHeader
        description="Add sarees, update stock, and decide what appears on the website."
        showAddProduct
        title="Products"
      />
      <section className="px-5 py-6 sm:px-8">
        {products.length === 0 ? (
          <EmptyState
            action={
              <Link
                className={buttonVariants({ size: "lg" })}
                href="/admin/products/new"
              >
                <Plus aria-hidden="true" />
                Add First Saree
              </Link>
            }
            description="Start by adding one saree with its price, stock, and image."
            title="No sarees added yet"
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="divide-y divide-border">
              {products.map((product) => {
                const image = product.images[0];

                return (
                  <article
                    className="grid gap-4 p-4 sm:grid-cols-[88px_1fr_auto] sm:items-center"
                    key={product.id}
                  >
                    <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
                      {image ? (
                        <Image
                          alt={image.altText ?? product.name}
                          className="object-cover"
                          fill
                          sizes="88px"
                          src={image.url}
                        />
                      ) : (
                        <TextilePlaceholder />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-2xl text-foreground">
                          {product.name}
                        </h2>
                        <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
                          {product.isPublished ? "Live" : "Draft"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatPrice(product.price)} · {product.stockQuantity} in stock
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {product.category?.name ?? "No collection"}
                      </p>
                    </div>
                    <Link
                      className={buttonVariants({ variant: "outline" })}
                      href={`/admin/products/${product.id}/edit`}
                    >
                      <Edit aria-hidden="true" />
                      Edit
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
