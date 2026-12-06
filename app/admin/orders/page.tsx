import Link from "next/link";
import { ArrowRight, RefreshCw, ShoppingBag, TriangleAlert } from "lucide-react";

import { AdminHeader } from "@/components/admin/admin-header";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import {
  getAdminOrders,
  getOrderSummary,
  isDatabaseUnavailable,
} from "@/server/queries/order.queries";

const statusLabels: Record<string, string> = {
  PLACED: "Awaiting payment",
  CONFIRMED: "To pack",
  PACKED: "Ready to ship",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<string, string> = {
  PLACED: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-emerald-100 text-emerald-900",
  PACKED: "bg-sky-100 text-sky-900",
  SHIPPED: "bg-indigo-100 text-indigo-900",
  DELIVERED: "bg-muted text-foreground",
  CANCELLED: "bg-rose-100 text-rose-900",
};

type AdminOrdersPageProps = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const [{ status }, orderData] = await Promise.all([
    searchParams,
    Promise.all([getAdminOrders(), getOrderSummary()])
      .then(([orders, summary]) => ({ orders, summary }))
      .catch((error: unknown) => {
        if (isDatabaseUnavailable(error)) return null;
        throw error;
      }),
  ]);
  const orders = orderData?.orders ?? [];
  const summary = orderData?.summary;
  const allowedStatuses = ["ALL", "PLACED", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
  const filter = allowedStatuses.includes(status ?? "ALL") ? status ?? "ALL" : "ALL";
  const visibleOrders = filter === "ALL"
    ? orders
    : orders.filter((order) => order.orderStatus === filter);

  return (
    <>
      <AdminHeader
        description="Review new orders and keep each delivery moving."
        title="Orders"
      />
      <main className="space-y-6 px-5 py-6 sm:px-8">
        <section aria-label="Order overview" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {[
            ["All orders", summary?.total ?? "—"],
            ["Awaiting payment", summary?.awaitingPayment ?? "—"],
            ["To pack", summary?.toPack ?? "—"],
            ["To ship", summary?.toShip ?? "—"],
            ["Delivered", summary?.delivered ?? "—"],
          ].map(([label, value]) => (
            <div className="border-l-2 border-primary/40 pl-3 py-1" key={label}>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-heading text-2xl text-foreground">Recent orders</h2>
            <p className="mt-1 text-sm text-muted-foreground">{visibleOrders.length} shown</p>
          </div>
          <form action="/admin/orders" className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground" htmlFor="status">Status</label>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              defaultValue={filter}
              id="status"
              name="status"
            >
              {allowedStatuses.map((value) => (
                <option key={value} value={value}>
                  {value === "ALL" ? "All orders" : statusLabels[value]}
                </option>
              ))}
            </select>
            <button className={buttonVariants({ variant: "outline" })} type="submit">Apply</button>
          </form>
        </div>

        {!orderData ? (
          <div className="flex flex-col gap-3 border border-amber-300 bg-amber-50 p-4 text-amber-950 sm:flex-row sm:items-center sm:justify-between" role="alert">
            <p className="flex items-start gap-2 text-sm">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>Orders are temporarily unavailable because the database cannot be reached. Check your internet connection and Neon status, then retry.</span>
            </p>
            <Link className={buttonVariants({ variant: "outline" })} href="/admin/orders">
              <RefreshCw aria-hidden="true" className="mr-2 size-4" /> Retry
            </Link>
          </div>
        ) : visibleOrders.length === 0 ? (
          <EmptyState
            description={orders.length === 0 ? "Customer orders will appear here after checkout." : "There are no orders in this status."}
            title={orders.length === 0 ? "No orders yet" : "No matching orders"}
          />
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {visibleOrders.map((order) => (
              <Link
                className="grid gap-3 py-4 transition-colors hover:bg-muted/40 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:px-3"
                href={`/admin/orders/${order.id}`}
                key={order.id}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-foreground">{order.orderNumber}</h3>
                    <span className={`rounded-sm px-2 py-1 text-xs font-medium ${statusStyles[order.orderStatus]}`}>
                      {statusLabels[order.orderStatus]}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {order.customerName} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? "item" : "items"} · {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:block sm:text-right">
                  <span className="text-xs text-muted-foreground">{order.paymentStatus === "PAID" ? "Paid" : order.paymentStatus === "PENDING" ? "Payment pending" : order.paymentStatus}</span>
                  <p className="font-medium text-foreground">{formatPrice(order.totalAmount)}</p>
                </div>
                <ArrowRight aria-hidden="true" className="hidden size-4 text-muted-foreground sm:block" />
              </Link>
            ))}
          </div>
        )}
        {orders.length > 0 ? <p className="text-xs text-muted-foreground"><ShoppingBag aria-hidden="true" className="mr-1 inline size-3" />Order totals include the amount charged at checkout.</p> : null}
      </main>
    </>
  );
}
