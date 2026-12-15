import { readInput } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { listParents, parentInputSchema, saveParent } from "@/lib/server/profiles";

export async function GET() {
  try {
    await requireApiRole("admin");
    return Response.json(await listParents(), {
      headers: { "Cache-Control": "private, max-age=5, stale-while-revalidate=15" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiRole("admin");
    const created = await saveParent(await readInput(request, parentInputSchema));
    const parents = await listParents();
    return Response.json(parents.find((parent) => parent.id === created.id), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
