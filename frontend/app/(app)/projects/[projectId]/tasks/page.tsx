"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getProject } from "@/lib/api/projects";
import { listProjectTasks } from "@/lib/api/tasks";
import type { Project, Task, TaskStatus, TaskPriority } from "@/types";
import { Topbar, SearchBox } from "@/components/layout/Topbar";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import {
  TASK_STATUS_ORDER,
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  priorityClasses,
  taskStatusClasses,
  formatDate,
  isOverdue,
} from "@/lib/utils";

const COLUMN_DOT: Record<TaskStatus, string> = {
  todo: "bg-slate-light",
  in_progress: "bg-amber",
  in_review: "bg-indigo-400",
  done: "bg-green-600",
};

export default function TaskBoardPage() {
  const params = useParams<{ projectId: string }>();
  const { user, accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [view, setView] = useState<"board" | "list">("board");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [assigneeId, setAssigneeId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, taskRes] = await Promise.all([
        getProject(params.projectId, accessToken),
        listProjectTasks(
          params.projectId,
          { limit: 100, priority: priority || undefined, assigneeId: assigneeId || undefined, sortBy: "dueDate", sortOrder: "asc" },
          accessToken
        ),
      ]);
      setProject(projRes.data);
      setTasks(taskRes.data);
    } finally {
      setLoading(false);
    }
  }, [params.projectId, accessToken, priority, assigneeId]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = tasks.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
  const canCreate = user?.role === "admin" || (user?.role === "project_manager" && user.id === project?.managerId);
  const assigneeOptions = project ? [project.manager, ...project.members.map((m) => m.user)] : [];

  return (
    <div className="flex h-[calc(100vh-52px)] flex-col">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> /{" "}
        {project && <Link href={`/projects/${project.id}`} className="font-semibold text-indigo">{project.name}</Link>} / Tasks
      </div>

      <Topbar
        title="Tasks"
        subtitle={project ? `${project.name} · ${tasks.length} tasks` : undefined}
        actions={
          canCreate ? (
            <Link href={`/projects/${params.projectId}/tasks/new`}>
              <Button>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                New task
              </Button>
            </Link>
          ) : undefined
        }
      />

      <div className="mb-4.5 flex flex-shrink-0 flex-wrap items-center gap-2.5">
        <SearchBox placeholder="Search tasks..." value={search} onChange={setSearch} />
        <Select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority | "")} className="w-auto">
          <option value="">All priorities</option>
          {(["urgent", "high", "medium", "low"] as TaskPriority[]).map((p) => (
            <option key={p} value={p}>{TASK_PRIORITY_LABELS[p]}</option>
          ))}
        </Select>
        <Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="w-auto">
          <option value="">All assignees</option>
          {assigneeOptions.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
        <div className="ml-auto flex gap-1 rounded-lg bg-gray-100 p-1">
          <button onClick={() => setView("board")} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${view === "board" ? "bg-white shadow-sm" : "text-slate"}`}>Board</button>
          <button onClick={() => setView("list")} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${view === "list" ? "bg-white shadow-sm" : "text-slate"}`}>List</button>
        </div>
      </div>

      {loading ? (
        <p className="py-16 text-center text-xs text-slate-light">Loading tasks...</p>
      ) : view === "board" ? (
        <div className="grid flex-1 grid-cols-1 gap-3.5 overflow-x-auto sm:grid-cols-2 lg:grid-cols-4">
          {TASK_STATUS_ORDER.map((status) => {
            const colTasks = filtered.filter((t) => t.status === status);
            return (
              <div key={status} className="flex min-h-0 flex-col rounded-xl bg-gray-100 p-3">
                <div className="mb-3 flex flex-shrink-0 items-center justify-between px-1">
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <span className={`h-2 w-2 rounded-full ${COLUMN_DOT[status]}`} />
                    {TASK_STATUS_LABELS[status]}
                  </span>
                  <span className="rounded-full bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-light">{colTasks.length}</span>
                </div>
                <div className="scroll-thin flex-1 space-y-2 overflow-y-auto pr-0.5">
                  {colTasks.map((t) => (
                    <Link
                      key={t.id}
                      href={`/projects/${params.projectId}/tasks/${t.id}`}
                      className="block rounded-lg border border-transparent bg-white p-3.5 shadow-sm hover:border-indigo-100"
                    >
                      <div className="mb-2.5 flex items-start justify-between gap-2">
                        <span className="text-[13px] font-semibold leading-snug">{t.title}</span>
                        <Chip className={priorityClasses(t.priority) + " flex-shrink-0"}>{TASK_PRIORITY_LABELS[t.priority]}</Chip>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`font-mono text-[11px] ${isOverdue(t.dueDate, t.status) ? "font-semibold text-red-600" : "text-slate"}`}>
                          {t.dueDate ? (isOverdue(t.dueDate, t.status) ? "Overdue" : formatDate(t.dueDate)) : "No due date"}
                        </span>
                        {t.assignee ? <Avatar name={t.assignee.name} size="xs" /> : <span className="text-xs text-slate-light">—</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-white">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line">
                <Th>Task</Th>
                <Th>Status</Th>
                <Th>Priority</Th>
                <Th>Assignee</Th>
                <Th>Due date</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-line last:border-0 hover:bg-gray-50/60">
                  <Td>
                    <Link href={`/projects/${params.projectId}/tasks/${t.id}`} className={`font-semibold ${t.status === "done" ? "text-slate-light line-through" : ""}`}>
                      {t.title}
                    </Link>
                  </Td>
                  <Td><Chip className={taskStatusClasses(t.status)} dot>{TASK_STATUS_LABELS[t.status]}</Chip></Td>
                  <Td><Chip className={priorityClasses(t.priority)}>{TASK_PRIORITY_LABELS[t.priority]}</Chip></Td>
                  <Td>
                    {t.assignee ? (
                      <span className="flex items-center gap-2"><Avatar name={t.assignee.name} size="xs" />{t.assignee.name}</span>
                    ) : (
                      <span className="text-slate-light">Unassigned</span>
                    )}
                  </Td>
                  <Td className={`font-mono text-xs ${isOverdue(t.dueDate, t.status) ? "font-semibold text-red-600" : "text-slate"}`}>
                    {t.dueDate ? formatDate(t.dueDate) : "—"}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-5 py-3.5 text-left font-mono text-[10.5px] font-medium uppercase tracking-wide text-slate-light">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-5 py-3.5 text-[13.5px] ${className}`}>{children}</td>;
}
