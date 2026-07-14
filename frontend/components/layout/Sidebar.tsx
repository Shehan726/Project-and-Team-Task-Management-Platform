"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@/components/ui/Avatar";
import { ROLE_LABELS, cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <path d="M3 3h8v8H3V3zm10 0h8v5h-8V3zm0 8h8v10h-8V11zM3 14h8v7H3v-7z" />
    ),
  },
  {
    href: "/projects",
    label: "Projects",
    icon: <path d="M3 4h18v16H3V4zm0 5h18" />,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="hidden w-60 flex-shrink-0 flex-col border-r border-line bg-white p-4 md:flex">
      <Link href="/dashboard" className="mb-7 flex items-center gap-2.5 px-1.5">
        <div className="relative h-6.5 w-6.5 flex-shrink-0 rounded-lg bg-indigo">
          <span className="absolute inset-[6px] rounded-sm bg-amber" />
        </div>
        <span className="font-display text-[16.5px] font-bold">TaskFlow</span>
      </Link>

      <nav className="mb-4 flex flex-col gap-0.5">
        <NavItem href="/dashboard" label="Dashboard" active={isActive("/dashboard")}>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="11" width="8" height="10" rx="1.5" />
          <rect x="3" y="14" width="8" height="7" rx="1.5" />
        </NavItem>
        <NavItem href="/projects" label="Projects" active={isActive("/projects")}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18" />
        </NavItem>
        {user.role === "admin" && (
          <NavItem href="/users" label="Users" active={isActive("/users")}>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5" />
            <circle cx="17.5" cy="8.5" r="2.7" />
            <path d="M15.8 13.6c2.9.4 5.2 2.9 5.2 6" />
          </NavItem>
        )}
      </nav>

      <div className="mb-4">
        <div className="mb-2 px-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-light">
          Account
        </div>
        <NavItem href="/profile" label="Profile & settings" active={isActive("/profile")}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20.5c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5" />
        </NavItem>
      </div>

      <div className="mt-auto flex items-center gap-2.5 border-t border-line pt-3">
        <Avatar name={user.name} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-xs">{user.name}</b>
          <span className="font-mono text-[11px] text-slate">{ROLE_LABELS[user.role]}</span>
        </div>
        <button
          onClick={() => logout()}
          title="Log out"
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-slate hover:bg-gray-100 hover:text-red-600"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <path d="M16 17l5-5-5-5M21 12H9" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

function NavItem({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium",
        active ? "bg-indigo-soft font-semibold text-indigo" : "text-slate hover:bg-gray-100"
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
        {children}
      </svg>
      {label}
    </Link>
  );
}
