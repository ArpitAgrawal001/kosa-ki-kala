export async function POST() {
  return Response.json({ error: "Create payment orders through checkout." }, { status: 405 });
}
