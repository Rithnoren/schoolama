import { redirect } from "next/navigation";

type SingleTeacherRouteProps = {
  params: Promise<{ id: string }>;
};

export default async function SingleTeacherRoute({
  params,
}: SingleTeacherRouteProps) {
  const { id } = await params;
  redirect(`/list/teachers/${encodeURIComponent(id)}`);
}
