import { cloudinary } from "@/lib/cloudinary";

export async function POST(request: Request) {
  try {
    const { paramsToSign } = await request.json();

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.CLOUDINARY_API_SECRET!,
    );

    return Response.json({ signature });
  } catch {
    return Response.json(
      { error: "Failed to sign upload request." },
      { status: 500 },
    );
  }
}