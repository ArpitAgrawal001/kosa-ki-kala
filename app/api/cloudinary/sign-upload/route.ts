import { cloudinary } from "@/lib/cloudinary";
import { getCurrentSession } from "@/lib/auth";
import { z } from "zod";

const uploadParamsSchema = z.object({
  timestamp: z.number().int().positive(),
  folder: z.literal("kosa-ki-kala/products"),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();

  if (session?.user.role !== "ADMIN") {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = uploadParamsSchema.safeParse(body?.paramsToSign);

    if (!parsed.success) {
      return Response.json({ error: "Invalid upload parameters." }, { status: 400 });
    }

    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!apiSecret) {
      return Response.json({ error: "Image uploads are not configured." }, { status: 503 });
    }

    const signature = cloudinary.utils.api_sign_request(
      parsed.data,
      apiSecret,
    );

    return Response.json({ signature });
  } catch {
    return Response.json(
      { error: "Failed to sign upload request." },
      { status: 500 },
    );
  }
}
