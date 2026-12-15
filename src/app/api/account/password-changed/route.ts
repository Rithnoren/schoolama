import { auth } from "@clerk/nextjs/server";
import { getCurrentAppUser } from "@/lib/server/authorization";
import { errorResponse } from "@/lib/server/errors";
import { db } from "@/prisma/db";

export async function POST() {
  await auth.protect();
  try {
    const user = await getCurrentAppUser();
    await db.orm.public.User.where({ id: user.id }).update({ mustChangePassword: false });
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
