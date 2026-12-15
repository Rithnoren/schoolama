import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { readInput } from "@/lib/server/api";
import { listStudents, saveStudent, studentInputSchema } from "@/lib/server/profiles";

export async function GET() {
  await auth.protect();
  try {
    await requireApiRole("admin", "teacher", "parent");
    return Response.json(await listStudents());
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    const input = await readInput(request, studentInputSchema);
    return Response.json(await saveStudent(input), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
import { auth } from "@clerk/nextjs/server";
