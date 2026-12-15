import { getCurrentAppUser } from "@/lib/server/authorization";
import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import Topbar from "@/components/Topbar";
import { AppRoleProvider } from "@/components/AppRoleProvider";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentAppUser();
  if (user.mustChangePassword) redirect("/change-password");

  return (
    <AppRoleProvider role={user.role}>
      <div className="flex h-screen">
        <aside className="w-[180px] shrink-0 overflow-y-auto border-r border-gray-100 bg-white px-2 py-4 text-gray-500">
          <Navbar />
          <Menu />
        </aside>
        <main className="min-w-0 flex-1 overflow-auto bg-white text-black">
          <Topbar />
          {children}
        </main>
      </div>
    </AppRoleProvider>
  );
}
