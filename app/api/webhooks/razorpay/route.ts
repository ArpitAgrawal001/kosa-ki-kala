export function POST() {
  return Response.json(
    { message: "Razorpay webhook handling will be configured in the payment phase." },
    { status: 501 },
  );
}
