import { ZodError } from "zod";
import { DomainError } from "./services";
class OriginError extends Error {}

export function failure(error: unknown) {
  if (error instanceof OriginError)
    return Response.json({ error: error.message }, { status: 403 });
  if (error instanceof ZodError)
    return Response.json(
      {
        error: "Revise os campos informados.",
        fields: error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  if (error instanceof DomainError)
    return Response.json({ error: error.message }, { status: 400 });
  console.error(error);
  return Response.json(
    {
      error: "Não foi possível salvar. Confira os vínculos e tente novamente.",
    },
    { status: 500 },
  );
}
export function verifyOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin === null) return;
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    throw new OriginError("Origem da operação não permitida.");
  }
  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.origin !== origin ||
    parsed.host !== request.headers.get("host")
  )
    throw new OriginError("Origem da operação não permitida.");
}
