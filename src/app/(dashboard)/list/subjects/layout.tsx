import { requirePageRole } from "@/lib/server/authorization";

export default async function SubjectRoutesLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("admin", "teacher");
  return children;
}
