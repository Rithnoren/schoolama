import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { z } from "zod";
import { randomInt } from "node:crypto";
import { db } from "@/prisma/db";
import { accountCredentialsSchema } from "@/lib/schemas/accountCredentials";
import { RequestError } from "./errors";

export const userRoleSchema = z.enum(["admin", "teacher", "student", "parent"]);
export const createUserSchema = accountCredentialsSchema.extend({
  role: userRoleSchema,
  mustChangePassword: z.boolean().default(false),
});

export async function createClerkUser(
  email: string,
  password: string,
) {
  const clerk = await clerkClient();
  try {
    return await clerk.users.createUser({ emailAddress: [email], password });
  } catch (error) {
    console.error("Clerk user creation failed:", error);
    throw new RequestError(
      "Clerk could not create this user. Check the username and password, then try again.",
      400,
    );
  }
}

export async function deleteClerkUser(clerkId: string) {
  const clerk = await clerkClient();
  await clerk.users.deleteUser(clerkId);
}

export async function listUsers() {
  const users = await db.orm.public.User
    .select("id", "username", "email", "role", "clerkId")
    .orderBy((user) => user.id.desc())
    .all();

  return users.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    linked: Boolean(user.clerkId),
  }));
}

export async function createUser(
  input: z.output<typeof createUserSchema>,
) {
  const existing = await db.orm.public.User.where({ email: input.email }).first();
  if (existing) throw new RequestError("That email address is already in use.", 409);

  const clerkUser = await createClerkUser(input.email, input.password);

  try {
    return await db.orm.public.User.create({
      clerkId: clerkUser.id,
      username: null,
      email: input.email,
      passwordHash: "clerk-managed",
      role: input.role,
      mustChangePassword: input.mustChangePassword,
    });
  } catch (error) {
    try {
      await deleteClerkUser(clerkUser.id);
    } catch (cleanupError) {
      console.error("Failed to remove Clerk user after database error:", cleanupError);
    }
    throw error;
  }
}

export async function changeUserRole(id: string, role: z.output<typeof userRoleSchema>) {
  const user = await db.orm.public.User
    .where({ id })
    .update({ role });
  if (!user) throw new RequestError("User not found.", 404);
  return user;
}

function temporaryPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let password = "Tmp!";
  for (let index = 0; index < 12; index++) {
    password += alphabet[randomInt(alphabet.length)];
  }
  return password;
}

export async function resetUserPassword(id: string, mustChangePassword: boolean) {
  const user = await db.orm.public.User.first({ id });
  if (!user) throw new RequestError("User not found.", 404);
  if (!user.clerkId || !user.email) {
    throw new RequestError("Only linked email accounts can have their password reset here.", 400);
  }

  const password = temporaryPassword();
  const clerk = await clerkClient();
  try {
    await clerk.users.updateUser(user.clerkId, { password });
  } catch (error) {
    console.error("Clerk password reset failed:", error);
    throw new RequestError("Clerk could not reset this password.", 400);
  }
  await db.orm.public.User.where({ id }).update({ mustChangePassword });
  return { email: user.email, password };
}
