import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { readInput } from "@/lib/server/api";
import { listTeachers, saveTeacher, teacherInputSchema } from "@/lib/server/profiles";

export async function GET() {
  try {
    await requireApiRole("admin", "teacher", "parent");
    return Response.json(await listTeachers(), {
      headers: { "Cache-Control": "private, max-age=5, stale-while-revalidate=15" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiRole("admin");
    const input = await readInput(request, teacherInputSchema);
    return Response.json(await saveTeacher(input), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
