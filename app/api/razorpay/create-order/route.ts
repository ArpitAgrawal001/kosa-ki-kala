export function POST() {
  return Response.json(
    { message: "Razorpay order creation will be configured in the payment phase." },
    { status: 501 },
  );
}
