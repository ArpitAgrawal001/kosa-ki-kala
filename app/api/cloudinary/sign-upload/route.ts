export function POST() {
  return Response.json(
    { message: "Cloudinary signed uploads will be configured in the upload phase." },
    { status: 501 },
  );
}
