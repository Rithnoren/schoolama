import { auth } from "@clerk/nextjs/server";
import { readInput, routeId } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/authorization";
import { errorResponse, RequestError } from "@/lib/server/errors";
import { changeUserRole, resetUserPassword, userRoleSchema } from "@/lib/server/users";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };

const roleUpdateSchema = z.object({ role: userRoleSchema });

export async function PATCH(request: Request, context: Context) {
  await auth.protect();
  try {
    const currentUser = await requireApiRole("admin");
    const id = await routeId(context);
    const { role } = await readInput(request, roleUpdateSchema);
    if (id === currentUser.id && role !== "admin") {
      throw new RequestError("You cannot remove your own admin role.", 400);
    }

    const user = await changeUserRole(id, role);
    return Response.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      linked: Boolean(user.clerkId),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, context: Context) {
  await auth.protect();
  try {
    const currentUser = await requireApiRole("admin");
    const id = await routeId(context);
    if (id === currentUser.id) {
      throw new RequestError("Use your account settings to change your own password.", 400);
    }
    const { mustChangePassword } = await readInput(
      request,
      z.object({ mustChangePassword: z.boolean().default(true) }),
    );
    return Response.json(await resetUserPassword(id, mustChangePassword));
  } catch (error) {
    return errorResponse(error);
  }
}
