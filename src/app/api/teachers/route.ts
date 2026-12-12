import { errorResponse } from "@/lib/server/database";
import { readInput } from "@/lib/server/api";
import { listTeachers, saveTeacher, teacherInputSchema } from "@/lib/server/profiles";

export async function GET() {
  try {
    return Response.json(await listTeachers());
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await readInput(request, teacherInputSchema);
    return Response.json(await saveTeacher(input), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
