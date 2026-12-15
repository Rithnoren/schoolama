import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { db } from "@/prisma/db";
import { RequestError } from "./errors";

export type AppRole = "admin" | "teacher" | "student" | "parent";

type AppUser = {
  id: string;
  clerkId: string | null;
  username: string | null;
  email: string | null;
  role: AppRole;
  mustChangePassword: boolean;
};

export async function getCurrentAppUser(): Promise<AppUser> {
  const { userId } = await auth.protect();
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Authenticated Clerk user could not be loaded.");

  const username = clerkUser.username?.trim().toLowerCase() || null;
  const email = clerkUser.primaryEmailAddress?.emailAddress?.trim().toLowerCase() || null;

  const linkedUser = await db.orm.public.User.where({ clerkId: userId }).first();
  if (linkedUser) {
    const updated = await db.orm.public.User
      .where({ id: linkedUser.id })
      .update({ username, email });
    if (!updated) throw new Error("The application user could not be updated from Clerk.");
    return updated;
  }

  const usernameUser = username
    ? await db.orm.public.User.where({ username }).first()
    : null;
  const emailUser = !usernameUser && email
    ? await db.orm.public.User.where({ email }).first()
    : null;
  const existingUser = usernameUser ?? emailUser;
  if (existingUser) {
    const updated = await db.orm.public.User
      .where({ id: existingUser.id })
      .update({ clerkId: userId, username, email });
    if (!updated) throw new Error("The application user could not be linked to Clerk.");
    return updated;
  }

  if (!username && !email) {
    throw new Error("The Clerk user must have a username or email address.");
  }

  return db.orm.public.User.create({
    clerkId: userId,
    username,
    email,
    passwordHash: "clerk-managed",
    role: "student",
  });
}

export async function requireApiRole(...roles: AppRole[]): Promise<AppUser> {
  const user = await getCurrentAppUser();
  if (!roles.includes(user.role)) {
    throw new RequestError("You are not allowed to perform this action.", 403);
  }
  return user;
}

export async function requirePageRole(...roles: AppRole[]): Promise<AppUser> {
  const user = await getCurrentAppUser();
  if (!roles.includes(user.role)) notFound();
  return user;
}
