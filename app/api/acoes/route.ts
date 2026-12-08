import { execute, DomainError } from "@/lib/services";
import { schemas, type ActionName } from "@/lib/validation";
import { failure, verifyOrigin } from "@/lib/http";
export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    const body: { action: string; data: unknown } = await request.json();
    if (!Object.hasOwn(schemas, body.action) || body.action === "document")
      throw new DomainError("Operação não disponível.");
    return Response.json(await execute(body.action as ActionName, body.data));
  } catch (error) {
    return failure(error);
  }
}
