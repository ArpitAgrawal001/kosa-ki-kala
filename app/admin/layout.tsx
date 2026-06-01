import { requireAdmin } from "@/lib/auth";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-muted/30 lg:flex">
      <AdminSidebar />
      <div className="flex min-h-screen flex-1 flex-col pb-16 lg:pb-0">
        {children}
        <div className="fixed inset-x-0 bottom-0 z-20 lg:hidden">
          <AdminMobileNav />
        </div>
      </div>
    </div>
  );
}
