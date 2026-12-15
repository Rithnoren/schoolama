import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { readInput } from "@/lib/server/api";
import { listTeachers, saveTeacher, teacherInputSchema } from "@/lib/server/profiles";

export async function GET() {
  await auth.protect();
  try {
    await requireApiRole("admin", "teacher", "parent");
    return Response.json(await listTeachers());
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    const input = await readInput(request, teacherInputSchema);
    return Response.json(await saveTeacher(input), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
import { auth } from "@clerk/nextjs/server";
