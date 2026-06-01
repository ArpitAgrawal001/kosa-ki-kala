import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getCurrentSession } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getCurrentSession();

  if (session?.user.role === "ADMIN") {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium uppercase tracking-[0.22em] text-primary">
          Kosa Ki Kala
        </p>
        <h1 className="mt-4 font-heading text-4xl leading-tight text-foreground">
          Admin login
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Private access for managing sarees, stock, and orders.
        </p>
        <div className="mt-8">
          <Suspense>
            <AdminLoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
