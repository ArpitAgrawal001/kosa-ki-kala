import { createHmac, timingSafeEqual } from "node:crypto";

import { verifyPaymentWithProvider } from "@/server/actions/payment.actions";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = request.headers.get("x-razorpay-signature");
  if (!secret || !signature) return Response.json({ error: "Invalid webhook." }, { status: 400 });

  const rawBody = await request.text();
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  const signatureBuffer = Buffer.from(signature, "hex");
  if (expectedBuffer.length !== signatureBuffer.length || !timingSafeEqual(expectedBuffer, signatureBuffer)) {
    return Response.json({ error: "Invalid signature." }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string } };
      order?: { entity?: { id?: string } };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid webhook payload." }, { status: 400 });
  }
  if (event.event === "payment.captured" || event.event === "order.paid") {
    const entity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;
    const paymentId = entity?.id;
    const razorpayOrderId = entity?.order_id ?? orderEntity?.id;
    if (paymentId && razorpayOrderId) {
      const order = await prisma.order.findFirst({ where: { razorpayOrderId } });
      if (order) await verifyPaymentWithProvider(order.id, paymentId);
    }
  }

  return Response.json({ received: true });
}
