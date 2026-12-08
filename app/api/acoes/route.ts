import { z } from "zod";
import { execute, DomainError } from "../../../lib/services";
import { schemas, type ActionName } from "../../../lib/validation";
import { failure, verifyOrigin } from "../../../lib/http";

const actionBody = z.object({ action: z.string(), data: z.unknown() });

export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    const raw: unknown = await request.json().catch(() => {
      throw new DomainError("Envie um JSON válido.");
    });
    const body = actionBody.parse(raw);
    if (!Object.hasOwn(schemas, body.action) || body.action === "document")
      throw new DomainError("Operação não disponível.");
    return Response.json(await execute(body.action as ActionName, body.data));
  } catch (error) {
    return failure(error);
  }
}
