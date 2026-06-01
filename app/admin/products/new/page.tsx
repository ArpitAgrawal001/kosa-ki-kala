import { AdminHeader } from "@/components/admin/admin-header";
import { ProductForm } from "@/components/admin/product-form";
import { createProductAction } from "@/server/actions/product.actions";
import { getCategories } from "@/server/queries/category.queries";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <>
      <AdminHeader
        description="Add the important details first. Images can become easier after Cloudinary upload is added."
        title="Add Saree"
      />
      <section className="px-5 py-6 sm:px-8">
        <ProductForm
          action={createProductAction}
          categories={categories}
          submitLabel="Save Saree"
        />
      </section>
    </>
  );
}
