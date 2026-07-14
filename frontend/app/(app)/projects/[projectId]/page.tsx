"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getProject } from "@/lib/api/projects";
import { listProjectTasks } from "@/lib/api/tasks";
import type { Project, Task } from "@/types";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import {
  projectStatusClasses,
  PROJECT_STATUS_LABELS,
  taskStatusClasses,
  TASK_STATUS_LABELS,
  priorityClasses,
  TASK_PRIORITY_LABELS,
  formatDate,
  isOverdue,
} from "@/lib/utils";

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const { user, accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tab, setTab] = useState<"tasks" | "members">("tasks");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, taskRes] = await Promise.all([
        getProject(params.projectId, accessToken),
        listProjectTasks(params.projectId, { limit: 5, sortBy: "createdAt", sortOrder: "desc" }, accessToken),
      ]);
      setProject(projRes.data);
      setTasks(taskRes.data);
    } finally {
      setLoading(false);
    }
  }, [params.projectId, accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || !project) return <p className="py-16 text-center text-xs text-slate-light">Loading...</p>;

  const canManage = user?.role === "admin" || (user?.role === "project_manager" && user.id === project.managerId);

  const statusCounts = {
    todo: 0, in_progress: 0, in_review: 0, done: 0,
  } as Record<Task["status"], number>;
  // Approximate breakdown from the loaded task sample isn't accurate for all tasks;
  // in a full implementation, fetch counts from a dedicated summary endpoint or all tasks.
  tasks.forEach((t) => { statusCounts[t.status] += 1; });

  return (
    <div>
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> / {project.name}
      </div>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-2 flex items-center gap-2.5 font-display text-[25px] font-semibold tracking-tight">
            {project.name}
            <Chip className={projectStatusClasses(project.status)}>{PROJECT_STATUS_LABELS[project.status]}</Chip>
          </h1>
          {project.description && <p className="max-w-xl text-[13.5px] leading-relaxed text-slate">{project.description}</p>}
        </div>
        {canManage && (
          <div className="flex flex-shrink-0 gap-2">
            <Link href={`/projects/${project.id}/edit`}><Button variant="ghost">Edit</Button></Link>
            <Link href={`/projects/${project.id}/tasks/new`}>
              <Button>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                New task
              </Button>
            </Link>
          </div>
        )}
      </div>

      <div className="mb-5 flex flex-wrap gap-6 rounded-xl border border-line bg-white px-4.5 py-4">
        <MetaItem label="Manager"><Avatar name={project.manager.name} size="xs" /> {project.manager.name}</MetaItem>
        <MetaItem label="Start date">{formatDate(project.startDate)}</MetaItem>
        <MetaItem label="End date">{formatDate(project.endDate)}</MetaItem>
        <MetaItem label="Members">{project.members.length} people</MetaItem>
        <MetaItem label="Created">{formatDate(project.createdAt)}</MetaItem>
      </div>

      <div className="mb-5 rounded-card border border-line bg-white p-5">
        <div className="mb-2.5 flex items-baseline justify-between">
          <b className="font-display text-[15.5px]">Overall progress</b>
          <span className="font-mono text-xl font-bold text-indigo">{project.progress ?? 0}%</span>
        </div>
        <div className="mb-4 h-2 w-full overflow-hidden rounded-md bg-gray-100">
          <div className="h-full rounded-md bg-gradient-to-r from-indigo to-indigo-400" style={{ width: `${project.progress ?? 0}%` }} />
        </div>
        <div className="flex flex-wrap gap-4">
          <span className="text-xs text-slate"><b className="text-ink">{project._count.tasks}</b> total tasks</span>
        </div>
      </div>

      <div className="mb-5 flex gap-6 border-b border-line">
        <button
          onClick={() => setTab("tasks")}
          className={`border-b-2 pb-2.5 text-[13.5px] font-semibold ${tab === "tasks" ? "border-indigo text-indigo" : "border-transparent text-slate"}`}
        >
          Tasks
        </button>
        <button
          onClick={() => setTab("members")}
          className={`border-b-2 pb-2.5 text-[13.5px] font-semibold ${tab === "members" ? "border-indigo text-indigo" : "border-transparent text-slate"}`}
        >
          Members
        </button>
      </div>

      {tab === "tasks" && (
        <div className="rounded-card border border-line bg-white p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="font-display text-[15px] font-semibold">Recent tasks</h3>
            <Link href={`/projects/${project.id}/tasks`} className="text-xs font-semibold text-indigo">View task board →</Link>
          </div>
          {tasks.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-light">No tasks yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {tasks.map((t) => (
                <Link key={t.id} href={`/projects/${project.id}/tasks/${t.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <b className="mb-1 block truncate text-[13px] font-semibold">{t.title}</b>
                    <div className="flex items-center gap-2">
                      <Chip className={priorityClasses(t.priority)}>{TASK_PRIORITY_LABELS[t.priority]}</Chip>
                      <span className={`font-mono text-[11px] ${isOverdue(t.dueDate, t.status) ? "font-semibold text-red-600" : "text-slate"}`}>
                        {isOverdue(t.dueDate, t.status) ? "Overdue" : TASK_STATUS_LABELS[t.status]}
                      </span>
                    </div>
                  </div>
                  {t.assignee && <Avatar name={t.assignee.name} size="sm" />}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "members" && (
        <div className="rounded-card border border-line bg-white p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="font-display text-[15px] font-semibold">Team members</h3>
            {canManage && (
              <Link href={`/projects/${project.id}/members`} className="text-xs font-semibold text-indigo">Manage members →</Link>
            )}
          </div>
          <div className="divide-y divide-line">
            <div className="flex items-center gap-3 py-3 first:pt-0">
              <Avatar name={project.manager.name} size="md" />
              <div className="min-w-0 flex-1">
                <b className="block text-[13.5px] font-semibold">{project.manager.name}</b>
                <span className="text-xs text-slate">{project.manager.email}</span>
              </div>
              <Chip className="bg-indigo-soft text-indigo">OWNER</Chip>
            </div>
            {project.members.map((m) => (
              <div key={m.id} className="flex items-center gap-3 py-3 last:pb-0">
                <Avatar name={m.user.name} size="md" />
                <div className="min-w-0 flex-1">
                  <b className="block text-[13.5px] font-semibold">{m.user.name}</b>
                  <span className="text-xs text-slate">{m.user.email}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-slate-light">{label}</div>
      <div className="flex items-center gap-1.5 text-[13.5px] font-semibold">{children}</div>
    </div>
  );
}
