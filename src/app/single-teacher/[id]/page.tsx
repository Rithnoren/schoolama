import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

type SingleTeacherRouteProps = {
  params: Promise<{ id: string }>;
};

export default async function SingleTeacherRoute({
  params,
}: SingleTeacherRouteProps) {
  await auth.protect();
  const { id } = await params;
  redirect(`/list/teachers/${encodeURIComponent(id)}`);
}
