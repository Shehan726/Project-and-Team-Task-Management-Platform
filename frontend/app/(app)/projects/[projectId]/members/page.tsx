"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getProject, addProjectMember, removeProjectMember } from "@/lib/api/projects";
import { listUsers } from "@/lib/api/users";
import type { Project, User } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export default function ProjectMembersPage() {
  const params = useParams<{ projectId: string }>();
  const { accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ id: string; name: string; email: string } | null>(null);

  const loadProject = useCallback(async () => {
    const res = await getProject(params.projectId, accessToken);
    setProject(res.data);
  }, [params.projectId, accessToken]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    if (!search.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const res = await listUsers({ search, isActive: true, limit: 5 }, accessToken);
      const memberIds = new Set([project?.managerId, ...(project?.members.map((m) => m.userId) ?? [])]);
      setResults(res.data.filter((u) => !memberIds.has(u.id)));
    }, 300);
    return () => clearTimeout(t);
  }, [search, accessToken, project]);

  async function handleAdd(userId: string) {
    setAddingId(userId);
    try {
      await addProjectMember(params.projectId, userId, accessToken);
      setSearch("");
      setResults([]);
      await loadProject();
    } finally {
      setAddingId(null);
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;
    await removeProjectMember(params.projectId, removeTarget.id, accessToken);
    setRemoveTarget(null);
    await loadProject();
  }

  if (!project) return <p className="py-16 text-center text-xs text-slate-light">Loading...</p>;

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> /{" "}
        <Link href={`/projects/${project.id}`} className="font-semibold text-indigo">{project.name}</Link> / Members
      </div>
      <div className="mb-5">
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Team members</h1>
        <p className="text-[13px] text-slate">Add or remove people from {project.name}.</p>
      </div>

      <div className="mb-5 p-5 rounded-card border border-line bg-white p-5.5">
        <h3 className="mb-1 font-display text-[15.5px] font-semibold">Add a member</h3>
        <p className="mb-4 text-xs text-slate">Search by name or email. Only active users not already on this project will show up.</p>

        <div className="relative">
          <div className={`flex items-center gap-2 rounded-lg border bg-white px-3.5 py-2.5 ${search ? "border-indigo ring-4 ring-indigo/10" : "border-line"}`}>
            <svg viewBox="0 0 24 24" className="h-4 w-4 flex-shrink-0 text-slate-light" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-none bg-transparent text-[13.5px] outline-none"
            />
          </div>

          {results.length > 0 && (
            <div className="mt-[-1px]  overflow-hidden rounded-b-lg border border-t-0 border-line shadow-lg">
              {results.map((u) => (
                <div key={u.id} className="flex items-center gap-2.5 border-b border-line bg-white px-3.5 py-2.5 last:border-0 hover:bg-gray-50">
                  <Avatar name={u.name} />
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-[13px] font-semibold">{u.name}</b>
                    <span className="text-[11.5px] text-slate">{u.email}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-shrink-0 border-indigo py-1.5 text-[12px] text-indigo hover:bg-indigo hover:text-white"
                    isLoading={addingId === u.id}
                    onClick={() => handleAdd(u.id)}
                  >
                    Add
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-card border border-line bg-white p-5.5">
        <div className="mb-4 p-5 flex items-center justify-between">
          <h3 className="font-display text-[15.5px] font-semibold">Current members</h3>
          <span className="font-mono text-[11px] text-slate">{project.members.length + 1} people</span>
        </div>

        <div className="divide-y divide-line">
          <div className="flex p-5 items-center gap-3 py-3 first:pt-0">
            <Avatar name={project.manager.name} size="md" />
            <div className="min-w-0 flex-1">
              <b className="block text-[13.5px] font-semibold">{project.manager.name}</b>
              <span className="text-xs text-slate">{project.manager.email}</span>
            </div>
            <Chip className="bg-indigo-soft text-indigo">OWNER</Chip>
          </div>

          {project.members.map((m) => (
            <div key={m.id} className="flex p-5  items-center gap-3 py-3 last:pb-0">
              <Avatar name={m.user.name} size="md" />
              <div className="min-w-0 flex-1">
                <b className="block text-[13.5px] font-semibold">{m.user.name}</b>
                <span className="text-xs text-slate">{m.user.email}</span>
              </div>
              <span className="mr-1.5 hidden font-mono text-[11px] text-slate-light sm:inline">Added {formatDate(m.addedAt)}</span>
              <button
                onClick={() => setRemoveTarget({ id: m.userId, name: m.user.name, email: m.user.email })}
                className="flex h-[30px] w-[30px] flex-shrink-0 items-center justify-center rounded-md border border-line hover:border-red-200 hover:bg-red-50"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-slate hover:text-red-600" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18" /><path d="M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2" /><path d="M19 6l-1 14a1 1 0 01-1 1H7a1 1 0 01-1-1L5 6" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      {removeTarget && (
        <div className="fixed  inset-0 z-10 flex items-center justify-center bg-black/45 p-5">
          <div className="w-full p-8 max-w-[400px] rounded-2xl bg-white p-6.5 shadow-2xl">
            <div className="mb-4  flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18" /><path d="M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2" /><path d="M19 6l-1 14a1 1 0 01-1 1H7a1 1 0 01-1-1L5 6" /></svg>
            </div>
            <h3 className="mb-2 font-display text-[17px] font-semibold">Remove member?</h3>
            <p className="mb-4 text-[13.5px] text-slate">They&apos;ll lose access to this project immediately.</p>
            <div className="mb-4.5 flex items-center gap-2.5 rounded-lg bg-gray-50 p-3">
              <Avatar name={removeTarget.name} />
              <div>
                <b className="block text-[13px] font-semibold">{removeTarget.name}</b>
                <span className="text-[11.5px] text-slate">{removeTarget.email}</span>
              </div>
            </div>
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-800" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
              <p className="text-[11.5px] leading-relaxed text-amber-800">
                Tasks currently assigned to {removeTarget.name} in this project will become unassigned.
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <Button variant="ghost" type="button" onClick={() => setRemoveTarget(null)}>Cancel</Button>
              <Button variant="danger" type="button" onClick={confirmRemove}>Remove member</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
