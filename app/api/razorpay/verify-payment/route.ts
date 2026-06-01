export function POST() {
  return Response.json(
    { message: "Razorpay payment verification will be configured in the payment phase." },
    { status: 501 },
  );
}
