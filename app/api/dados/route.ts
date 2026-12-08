import { getData } from "@/lib/services";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    return Response.json(await getData(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      {
        error:
          "Não foi possível carregar o banco local. Execute a migração e o seed e tente novamente.",
      },
      { status: 500 },
    );
  }
}
