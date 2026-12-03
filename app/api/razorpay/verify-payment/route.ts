import { verifyPaymentAction } from "@/server/actions/payment.actions";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const result = await verifyPaymentAction(body);
  return Response.json(result, { status: result.success ? 200 : 400 });
}
