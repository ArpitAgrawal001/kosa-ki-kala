import Link from "next/link";
import { Plus } from "lucide-react";

import { AdminSignOutButton } from "@/components/admin/admin-sign-out-button";
import { buttonVariants } from "@/components/ui/button";

type AdminHeaderProps = {
  title: string;
  description?: string;
  showAddProduct?: boolean;
};

export function AdminHeader({
  title,
  description,
  showAddProduct = false,
}: AdminHeaderProps) {
  return (
    <header className="border-b border-border bg-background/80 px-5 py-5 backdrop-blur sm:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Admin
          </p>
          <h1 className="mt-1 font-heading text-4xl leading-tight text-foreground">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {showAddProduct ? (
            <Link
              className={buttonVariants({ size: "lg" })}
              href="/admin/products/new"
            >
              <Plus aria-hidden="true" />
              Add Saree
            </Link>
          ) : null}
          <AdminSignOutButton />
        </div>
      </div>
    </header>
  );
}
