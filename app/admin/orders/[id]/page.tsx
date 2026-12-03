import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, PackageCheck } from "lucide-react";

import { AdminHeader } from "@/components/admin/admin-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getAdminOrderById } from "@/server/queries/order.queries";
import { updateOrderStatusAction } from "@/server/actions/order-management.actions";

const statusLabels: Record<string, string> = {
  PLACED: "Awaiting payment",
  CONFIRMED: "Confirmed · ready to pack",
  PACKED: "Packed · ready to ship",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const nextStatuses: Record<string, { value: string; label: string }[]> = {
  PLACED: [{ value: "CANCELLED", label: "Cancel unpaid order" }],
  CONFIRMED: [
    { value: "PACKED", label: "Mark as packed" },
    { value: "CANCELLED", label: "Cancel order" },
  ],
  PACKED: [
    { value: "SHIPPED", label: "Mark as shipped" },
    { value: "CANCELLED", label: "Cancel order" },
  ],
  SHIPPED: [{ value: "DELIVERED", label: "Mark as delivered" }],
  DELIVERED: [],
  CANCELLED: [],
};

type AdminOrderPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
};

export default async function AdminOrderPage({
  params,
  searchParams,
}: AdminOrderPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const order = await getAdminOrderById(id);

  if (!order) {
    return (
      <>
        <AdminHeader title="Order not found" />
        <main className="px-5 py-8 sm:px-8">
          <p className="text-muted-foreground">This order may have been removed.</p>
          <Link className={`${buttonVariants({ variant: "outline" })} mt-5`} href="/admin/orders">
            <ArrowLeft aria-hidden="true" /> Back to orders
          </Link>
        </main>
      </>
    );
  }

  const canProgress = order.paymentStatus === "PAID";
  const transitions = nextStatuses[order.orderStatus].filter(
    (status) =>
      status.value === "CANCELLED"
        ? order.paymentStatus !== "PAID"
        : canProgress,
  );

  return (
    <>
      <AdminHeader
        description={`Placed ${new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`}
        title={order.orderNumber}
      />
      <main className="space-y-6 px-5 py-6 sm:px-8">
        <Link className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" href="/admin/orders">
          <ArrowLeft aria-hidden="true" className="size-4" /> All orders
        </Link>

        {query.updated === "1" ? (
          <p className="flex items-center gap-2 border-l-2 border-emerald-700 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
            <CheckCircle2 aria-hidden="true" className="size-4" /> Order status updated.
          </p>
        ) : null}

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="space-y-6">
            <section className="border-y border-border py-5">
              <h2 className="font-heading text-2xl text-foreground">Items</h2>
              <ul className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <li className="flex gap-4 py-4" key={item.id}>
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-sm bg-muted">
                      {item.imageUrl ? (
                        <Image alt={item.productName} className="object-cover" fill sizes="80px" src={item.imageUrl} />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground">{item.productName}</p>
                      <p className="mt-1 text-sm text-muted-foreground">Qty {item.quantity} · {formatPrice(item.priceAtPurchase)} each</p>
                    </div>
                    <p className="shrink-0 font-medium text-foreground">{formatPrice(item.priceAtPurchase * item.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-border pt-4 font-medium text-foreground">
                <span>Order total</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </section>

            <section className="grid gap-6 border-b border-border pb-6 sm:grid-cols-2">
              <div>
                <h2 className="font-heading text-xl text-foreground">Customer</h2>
                <p className="mt-3 font-medium text-foreground">{order.customerName}</p>
                <a className="mt-1 block text-sm text-primary hover:underline" href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a>
                <a className="mt-1 block text-sm text-primary hover:underline" href={`tel:${order.customerPhone}`}>{order.customerPhone}</a>
              </div>
              <div>
                <h2 className="font-heading text-xl text-foreground">Delivery address</h2>
                <address className="mt-3 space-y-1 text-sm not-italic text-muted-foreground">
                  <p>{order.addressLine1}</p>
                  {order.addressLine2 ? <p>{order.addressLine2}</p> : null}
                  <p>{order.city}, {order.state} {order.postalCode}</p>
                </address>
              </div>
            </section>
          </div>

          <aside className="space-y-5 border border-border bg-card p-5">
            <div>
              <p className="text-sm text-muted-foreground">Fulfillment</p>
              <p className="mt-1 font-medium text-foreground">{statusLabels[order.orderStatus]}</p>
            </div>
            <div className="flex items-center gap-2 border-t border-border pt-4">
              {order.paymentStatus === "PAID" ? (
                <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-700" />
              ) : (
                <Clock3 aria-hidden="true" className="size-4 text-amber-700" />
              )}
              <div>
                <p className="text-sm text-muted-foreground">Payment</p>
                <p className="font-medium text-foreground">{order.paymentStatus === "PAID" ? "Paid" : order.paymentStatus === "PENDING" ? "Awaiting payment" : order.paymentStatus}</p>
              </div>
            </div>
            {order.razorpayPaymentId ? (
              <p className="break-all border-t border-border pt-4 text-xs text-muted-foreground">Payment reference<br />{order.razorpayPaymentId}</p>
            ) : null}

            {transitions.length > 0 ? (
              <form action={updateOrderStatusAction} className="space-y-3 border-t border-border pt-4">
                <input name="orderId" type="hidden" value={order.id} />
                <label className="block text-sm font-medium text-foreground" htmlFor="next-status">Update order</label>
                <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" id="next-status" name="status" required>
                  {transitions.map((status) => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
                <Button className="w-full" type="submit">
                  <PackageCheck aria-hidden="true" /> Save status
                </Button>
                {!canProgress ? <p className="text-xs text-muted-foreground">Fulfillment updates unlock after payment is confirmed.</p> : null}
                {canProgress ? <p className="text-xs text-muted-foreground">Paid-order cancellations are unavailable here because refunds are not automated.</p> : null}
              </form>
            ) : (
              <p className="border-t border-border pt-4 text-sm text-muted-foreground">
                {order.orderStatus === "DELIVERED" ? "This order has been delivered." : "This order is closed."}
              </p>
            )}
          </aside>
        </section>
      </main>
    </>
  );
}
