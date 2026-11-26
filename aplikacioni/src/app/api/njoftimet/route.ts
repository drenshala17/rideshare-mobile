import { lexoNjoftimet } from "@/lib/njoftimet";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const result = await lexoNjoftimet();
    if (result.status === 401) {
      return Response.json({ error: "Duhet të hysh me GitHub." }, { status: 401, headers: noStore });
    }
    if (result.status === 403) {
      return Response.json(
        { error: "Njoftimet personale janë të disponueshme për udhëtarët." },
        { status: 403, headers: noStore },
      );
    }
    return Response.json(result, { headers: noStore });
  } catch {
    return Response.json(
      { error: "Njoftimet nuk mund të lexohen tani." },
      { status: 503, headers: noStore },
    );
  }
}
