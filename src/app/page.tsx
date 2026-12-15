import { getCurrentAppUser } from "@/lib/server/authorization";
import { redirect } from "next/navigation";

export default async function Home() {
  const user = await getCurrentAppUser();
  if (user.mustChangePassword) redirect("/change-password");
  redirect(`/${user.role}`);
}
