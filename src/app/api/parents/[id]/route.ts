import { auth } from "@clerk/nextjs/server";
import { readInput, routeId } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { listParents, parentInputSchema, saveParent } from "@/lib/server/profiles";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    const id = await routeId(context);
    await saveParent(await readInput(request, parentInputSchema), id);
    const parents = await listParents();
    return Response.json(parents.find((parent) => parent.id === id));
  } catch (error) {
    return errorResponse(error);
  }
}
