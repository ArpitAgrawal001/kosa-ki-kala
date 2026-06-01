import { Package, Sparkles, TriangleAlert, View } from "lucide-react";

import { AdminHeader } from "@/components/admin/admin-header";
import { SimpleMetricCard } from "@/components/admin/simple-metric-card";
import { getAdminProductSummary } from "@/server/queries/product.queries";

export default async function AdminDashboardPage() {
  const summary = await getAdminProductSummary();

  return (
    <>
      <AdminHeader
        description="A quick view of your sarees and stock."
        showAddProduct
        title="Dashboard"
      />
      <section className="grid gap-4 px-5 py-6 sm:grid-cols-2 sm:px-8 xl:grid-cols-4">
        <SimpleMetricCard
          detail="Total sarees added in admin."
          icon={Package}
          label="Products"
          value={summary.totalProducts}
        />
        <SimpleMetricCard
          detail="Visible to customers."
          icon={View}
          label="Published"
          value={summary.publishedProducts}
        />
        <SimpleMetricCard
          detail="Shown in selected sections."
          icon={Sparkles}
          label="Featured"
          value={summary.featuredProducts}
        />
        <SimpleMetricCard
          detail="Three or fewer pieces left."
          icon={TriangleAlert}
          label="Low stock"
          value={summary.lowStockProducts}
        />
      </section>
    </>
  );
}
