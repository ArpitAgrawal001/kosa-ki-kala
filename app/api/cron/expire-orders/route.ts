import { timingSafeEqual } from "node:crypto";

import { releaseExpiredOrderReservations } from "@/server/services/order.service";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";
  const expected = secret ? `Bearer ${secret}` : "";
  const receivedBuffer = Buffer.from(authorization);
  const expectedBuffer = Buffer.from(expected);
  if (
    !secret ||
    receivedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    return Response.json(await releaseExpiredOrderReservations());
  } catch {
    return Response.json({ error: "Could not reconcile expired reservations." }, { status: 500 });
  }
}
