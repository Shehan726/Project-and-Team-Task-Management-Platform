"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[240px_1fr]">
      <Sidebar />
      <main className="overflow-x-hidden px-5 pb-14 pt-6 md:px-8">{children}</main>
    </div>
  );
}

/** Wrap a page's contents with this to restrict it to specific roles; renders nothing (redirects) otherwise. */
export function RequireRole({
  roles,
  children,
}: {
  roles: Array<"admin" | "project_manager" | "team_member">;
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && !roles.includes(user.role)) {
      router.replace("/forbidden");
    }
  }, [isLoading, user, roles, router]);

  if (isLoading || !user || !roles.includes(user.role)) return null;
  return <>{children}</>;
}
