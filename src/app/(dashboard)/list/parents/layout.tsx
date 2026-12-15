import { requirePageRole } from "@/lib/server/authorization";

export default async function ParentRoutesLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("admin");
  return children;
}
