import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse, RequestError } from "@/lib/server/errors";
import { readInput, routeId } from "@/lib/server/api";
import { deleteProfile, getStudent, saveStudent, studentInputSchema } from "@/lib/server/profiles";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin", "teacher", "parent");
    const student = await getStudent(await routeId(context));
    if (!student) throw new RequestError("Student not found.", 404);
    return Response.json(student);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    const id = await routeId(context);
    return Response.json(await saveStudent(await readInput(request, studentInputSchema), id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    await deleteProfile("students", await routeId(context));
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
import { auth } from "@clerk/nextjs/server";
