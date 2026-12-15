import { requirePageRole } from "@/lib/server/authorization";

export default async function TeacherRoutesLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("admin", "teacher", "parent");
  return children;
}
