import { notFound } from "next/navigation";

import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { AdminHeader } from "@/components/admin/admin-header";
import { ProductForm } from "@/components/admin/product-form";
import {
  deleteProductAction,
  updateProductAction,
} from "@/server/actions/product.actions";
import { getCategories } from "@/server/queries/category.queries";
import { getAdminProductById } from "@/server/queries/product.queries";

type EditProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const updateAction = updateProductAction.bind(null, product.id);
  const deleteAction = deleteProductAction.bind(null, product.id);

  return (
    <>
      <AdminHeader
        description="Update product details, stock, and website visibility."
        title="Edit Saree"
      />
      <section className="space-y-4 px-5 py-6 sm:px-8">
        <div className="flex justify-end">
          <DeleteProductButton action={deleteAction} />
        </div>
        <ProductForm
          action={updateAction}
          categories={categories}
          product={product}
          submitLabel="Save Changes"
        />
      </section>
    </>
  );
}
