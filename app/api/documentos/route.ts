import { saveDocument } from "../../../lib/files";
import { config } from "../../../lib/config";
import { failure, verifyOrigin } from "../../../lib/http";
import { DomainError } from "../../../lib/services";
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
    const form = await request.formData().catch(() => {
      throw new DomainError(
        "Envie os dados do documento em um formulário válido.",
      );
    });
    return Response.json(await saveDocument(form));
  } catch (error) {
    return failure(error);
  }
}
