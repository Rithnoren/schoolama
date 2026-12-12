import { errorResponse } from "@/lib/server/database";
import { readInput } from "@/lib/server/api";
import { listStudents, saveStudent, studentInputSchema } from "@/lib/server/profiles";

export async function GET() {
  try {
    return Response.json(await listStudents());
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await readInput(request, studentInputSchema);
    return Response.json(await saveStudent(input), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
