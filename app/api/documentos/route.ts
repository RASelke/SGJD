import { saveDocument } from "@/lib/files";
import { config } from "@/lib/config";
import { failure, verifyOrigin } from "@/lib/http";
export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    if (
      Number(request.headers.get("content-length") || 0) >
      config.maxUploadBytes + 100000
    )
      return Response.json(
        { error: "Arquivo acima do limite configurado." },
        { status: 413 },
      );
    return Response.json(await saveDocument(await request.formData()));
  } catch (error) {
    return failure(error);
  }
}
