"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { RequireRole } from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { listUsers, deactivateUser } from "@/lib/api/users";
import type { User, Role } from "@/types";
import { Topbar, SearchBox } from "@/components/layout/Topbar";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { ROLE_LABELS, formatDate } from "@/lib/utils";

const ROLE_CHIP_CLASS: Record<Role, string> = {
  admin: "bg-violet-100 text-violet-800",
  project_manager: "bg-indigo-100 text-indigo-800",
  team_member: "bg-slate-100 text-slate-600",
};

function UserListInner() {
  const { accessToken } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [isActive, setIsActive] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listUsers(
        {
          page,
          limit: 10,
          search: search || undefined,
          role: role || undefined,
          isActive: isActive === "" ? undefined : isActive === "true",
        },
        accessToken
      );
      setUsers(res.data);
      setTotal(res.pagination.total);
    } finally {
      setLoading(false);
    }
  }, [accessToken, page, search, role, isActive]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDeactivate(id: string) {
    if (!confirm("Deactivate this user? They won't be able to log in until reactivated.")) return;
    await deactivateUser(id, accessToken);
    load();
  }

  return (
    <div>
      <Topbar
        title="Users"
        subtitle={`${total} total · manage accounts, roles, and access.`}
        actions={
          <Link href="/users/new">
            <Button>
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
              New user
            </Button>
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <SearchBox placeholder="Search by name or email..." value={search} onChange={(v) => { setPage(1); setSearch(v); }} />
        <Select value={role} onChange={(e) => { setPage(1); setRole(e.target.value as Role | ""); }} className="w-auto">
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="project_manager">Project Manager</option>
          <option value="team_member">Team Member</option>
        </Select>
        <Select value={isActive} onChange={(e) => { setPage(1); setIsActive(e.target.value); }} className="w-auto">
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
      </div>

      <div className="overflow-hidden rounded-card border border-line bg-white">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-line">
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Joined</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="py-10 text-center text-xs text-slate-light">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5} className="py-10 text-center text-xs text-slate-light">No users found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-0 hover:bg-gray-50/50">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={u.name} />
                      <div className="min-w-0">
                        <b className="block truncate text-[13.5px] font-semibold">{u.name}</b>
                        <span className="text-xs text-slate">{u.email}</span>
                      </div>
                    </div>
                  </Td>
                  <Td><Chip className={ROLE_CHIP_CLASS[u.role]}>{ROLE_LABELS[u.role].toUpperCase()}</Chip></Td>
                  <Td>
                    <span className="inline-flex items-center gap-1.5 text-[12.5px]">
                      <span className={`h-1.5 w-1.5 rounded-full ${u.isActive ? "bg-green-600" : "bg-gray-300"}`} />
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </Td>
                  <Td className="font-mono text-xs text-slate">{formatDate(u.createdAt)}</Td>
                  <Td>
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/users/${u.id}/edit`} className="flex h-[30px] w-[30px] items-center justify-center rounded-md border border-line hover:border-slate-light">
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-slate" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></svg>
                      </Link>
                      <button onClick={() => handleDeactivate(u.id)} className="flex h-[30px] w-[30px] items-center justify-center rounded-md border border-line hover:border-red-200 hover:bg-red-50">
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-slate hover:text-red-600" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18" /><path d="M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2" /><path d="M19 6l-1 14a1 1 0 01-1 1H7a1 1 0 01-1-1L5 6" /></svg>
                      </button>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="flex flex-wrap items-center justify-between gap-2.5 px-5 py-3.5">
          <span className="text-xs text-slate">
            Showing {users.length === 0 ? 0 : (page - 1) * 10 + 1}–{(page - 1) * 10 + users.length} of {total} users
          </span>
          <div className="flex gap-1.5">
            <PagerButton disabled={page === 1} onClick={() => setPage((p) => p - 1)}>&larr;</PagerButton>
            <PagerButton disabled={page * 10 >= total} onClick={() => setPage((p) => p + 1)}>&rarr;</PagerButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`px-5 py-3.5 text-left font-mono text-[10.5px] font-medium uppercase tracking-wide text-slate-light ${className}`}>
      {children}
    </th>
  );
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-5 py-3.5 align-middle text-[13.5px] ${className}`}>{children}</td>;
}
function PagerButton({ children, disabled, onClick }: { children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="h-[30px] w-[30px] rounded-md border border-line bg-white font-mono text-xs text-slate disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export default function UserListPage() {
  return (
    <RequireRole roles={["admin"]}>
      <UserListInner />
    </RequireRole>
  );
}
