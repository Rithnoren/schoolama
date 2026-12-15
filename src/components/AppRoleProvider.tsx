"use client";

import { createContext, useContext } from "react";
import type { AppRole } from "@/lib/server/authorization";

const AppRoleContext = createContext<AppRole>("student");

export function AppRoleProvider({
  role,
  children,
}: {
  role: AppRole;
  children: React.ReactNode;
}) {
  return <AppRoleContext.Provider value={role}>{children}</AppRoleContext.Provider>;
}

export function useAppRole() {
  return useContext(AppRoleContext);
}
