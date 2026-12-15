import { auth } from "@clerk/nextjs/server";
import { readInput } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { createUser, createUserSchema, listUsers } from "@/lib/server/users";

export async function GET() {
  await auth.protect();
  try {
    const currentUser = await requireApiRole("admin");
    return Response.json({
      users: await listUsers(),
      currentUserId: currentUser.id,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  await auth.protect();
  try {
    await requireApiRole("admin");
    const input = await readInput(request, createUserSchema);
    const user = await createUser(input);
    return Response.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      linked: true,
    }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
