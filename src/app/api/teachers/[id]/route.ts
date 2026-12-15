import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse, RequestError } from "@/lib/server/errors";
import { readInput, routeId } from "@/lib/server/api";
import { deleteProfile, getTeacher, saveTeacher, teacherInputSchema } from "@/lib/server/profiles";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin", "teacher", "parent");
    const teacher = await getTeacher(await routeId(context));
    if (!teacher) throw new RequestError("Teacher not found.", 404);
    return Response.json(teacher);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    const id = await routeId(context);
    return Response.json(await saveTeacher(await readInput(request, teacherInputSchema), id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    await deleteProfile("teachers", await routeId(context));
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
import { auth } from "@clerk/nextjs/server";
