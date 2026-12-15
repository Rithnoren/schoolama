import { requirePageRole } from "@/lib/server/authorization";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import { redirect } from "next/navigation";

export default async function ChangePasswordPage() {
  const user = await requirePageRole("admin", "teacher", "student", "parent");
  if (!user.mustChangePassword) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <ChangePasswordForm />
    </div>
  );
}
