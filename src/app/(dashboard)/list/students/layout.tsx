import { requirePageRole } from "@/lib/server/authorization";

export default async function StudentRoutesLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("admin", "teacher", "parent");
  return children;
}
