import { requirePageRole } from "@/lib/server/authorization";

export default async function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePageRole("admin");
  return children;
}
