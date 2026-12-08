import { getDocument } from "@/lib/files";
export const dynamic = "force-dynamic";
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id))
    return new Response("Documento não encontrado.", { status: 404 });
  const result = await getDocument(Number(id));
  if (!result)
    return new Response("Documento ou arquivo não encontrado.", {
      status: 404,
    });
  const download = new URL(request.url).searchParams.has("download");
  return new Response(new Uint8Array(result.bytes), {
    headers: {
      "Content-Type": result.doc.mime,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(result.doc.originalName)}`,
      "Cache-Control": "no-store",
    },
  });
}
