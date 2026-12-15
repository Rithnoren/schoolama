import { requirePageRole } from "@/lib/server/authorization";

export default async function ClassRoutesLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("admin", "teacher");
  return children;
}
