"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getTask, updateTaskStatus, listTaskComments, addTaskComment } from "@/lib/api/tasks";
import type { Task, TaskComment, TaskStatus } from "@/types";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { Textarea } from "@/components/ui/Input";
import {
  TASK_STATUS_ORDER,
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  priorityClasses,
  formatDate,
  formatDateTime,
  isOverdue,
} from "@/lib/utils";

export default function TaskDetailPage() {
  const params = useParams<{ projectId: string; taskId: string }>();
  const { user, accessToken } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const load = useCallback(async () => {
    const [taskRes, commentsRes] = await Promise.all([
      getTask(params.taskId, accessToken),
      listTaskComments(params.taskId, accessToken),
    ]);
    setTask(taskRes.data);
    setComments(commentsRes.data);
  }, [params.taskId, accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  if (!task || !user) return <p className="py-16 text-center text-xs text-slate-light">Loading...</p>;

  const isAssignee = task.assigneeId === user.id;
  const isOwner = user.role === "admin" || (user.role === "project_manager" && user.id === task.project.managerId);
  const canChangeStatus = isAssignee || isOwner;
  const currentIndex = TASK_STATUS_ORDER.indexOf(task.status);

  async function handleStatusClick(status: TaskStatus) {
    if (!canChangeStatus || status === task!.status) return;
    setUpdatingStatus(true);
    try {
      const res = await updateTaskStatus(task!.id, status, accessToken);
      setTask(res.data);
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleAddComment() {
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      await addTaskComment(task!.id, newComment.trim(), accessToken);
      setNewComment("");
      const res = await listTaskComments(task!.id, accessToken);
      setComments(res.data);
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[920px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> /{" "}
        <Link href={`/projects/${task.projectId}`} className="font-semibold text-indigo">{task.project.name}</Link> /{" "}
        <Link href={`/projects/${task.projectId}/tasks`} className="font-semibold text-indigo">Tasks</Link> / {task.title}
      </div>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-2 font-display text-[22px] font-semibold leading-snug tracking-tight">{task.title}</h1>
          <div className="flex flex-wrap gap-2">
            <Chip className="bg-amber-100 text-amber-800" dot>{TASK_STATUS_LABELS[task.status]}</Chip>
            <Chip className={priorityClasses(task.priority)}>{TASK_PRIORITY_LABELS[task.priority]} priority</Chip>
          </div>
        </div>
        {isOwner && (
          <Link href={`/projects/${task.projectId}/tasks/${task.id}/edit`}>
            <Button variant="ghost">Edit</Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
        {/* LEFT COLUMN */}
        <div>
          {canChangeStatus && (
            <div className="mb-4 rounded-card border border-line bg-white p-5.5">
              <h3 className="mb-3 ps-8 pt-5 font-display text-[14.5px] font-semibold">Update status</h3>
              <div className="flex items-center">
                {TASK_STATUS_ORDER.map((s, i) => {
                  const done = i < currentIndex;
                  const current = i === currentIndex;
                  return (
                    <button
                      key={s}
                      disabled={updatingStatus}
                      onClick={() => handleStatusClick(s)}
                      className="relative flex flex-1 flex-col items-center gap-2 pb-5 pt-1.5 text-center disabled:cursor-not-allowed"
                    >
                      {i > 0 && (
                        <span
                          className={`absolute right-1/2 top-[13px] h-1 w-full -z-0 ${
                            i <= currentIndex ? "bg-green-600" : "bg-line"
                          }`}
                        />
                      )}
                      <span
                        className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                          done
                            ? "border-green-600 bg-green-600"
                            : current
                            ? "border-amber bg-amber shadow-[0_0_0_4px_rgba(245,166,35,0.2)]"
                            : "border-line bg-slate-100"
                        }`}
                      >
                        {done && (
                          <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        )}
                      </span>
                      <span className={`font-mono text-[10px] font-semibold ${current ? "text-amber-800" : done ? "text-green-800" : "text-slate-light"}`}>
                        {TASK_STATUS_LABELS[s].toUpperCase()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mb-4.5 ps-8 pt-5 pb-5 rounded-card border border-line bg-white p-5.5 mb-5">
            <h3 className="mb-3 font-display text-[14.5px] font-semibold">Description</h3>
            <p className="text-[13.5px] leading-relaxed text-ink">
              {task.description || <span className="text-slate-light">No description provided.</span>}
            </p>
          </div>

          <div className="rounded-card border border-line bg-white p-5.5 ps-8 pt-5 pb-5">
            <h3 className="mb-1 font-display text-[14.5px] font-semibold">
              Comments <span className="font-normal text-slate-light">({comments.length})</span>
            </h3>

            <div className="divide-y divide-line ">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2.5 py-3.5 ">
                  <Avatar name={c.user.name} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-baseline gap-2">
                      <b className="text-[13px] font-semibold">{c.user.name}</b>
                      <span className="font-mono text-[11px] text-slate-light">{formatDateTime(c.createdAt)}</span>
                    </div>
                    <p className="text-[13px]  leading-relaxed">{c.comment}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2.5 pr-5">
              <Avatar name={user.name} />
              <div className="flex-1">
                <Textarea
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[60px]"
                />
                <div className="mt-2 flex justify-end">
                  <Button type="button" isLoading={posting} onClick={handleAddComment}>Comment</Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="rounded-card border border-line bg-white p-5.5 pb-5 ps-5 pt-5 pr-5 ">
          <div className="flex flex-col gap-4">
            <MetaRow label="Assignee">
              {task.assignee ? (
                <span className="flex items-center gap-1.5"><Avatar name={task.assignee.name} size="xs" />{task.assignee.name}</span>
              ) : "Unassigned"}
            </MetaRow>
            <MetaRow label="Due date">
              <span className={isOverdue(task.dueDate, task.status) ? "text-red-600" : ""}>
                {formatDate(task.dueDate)}
              </span>
            </MetaRow>
            <MetaRow label="Project">
              <Link href={`/projects/${task.projectId}`} className="text-indigo">{task.project.name}</Link>
            </MetaRow>
            <MetaRow label="Priority">{TASK_PRIORITY_LABELS[task.priority]}</MetaRow>
            <MetaRow label="Created by">
              <span className="flex items-center gap-1.5"><Avatar name={task.creator.name} size="xs" />{task.creator.name}</span>
            </MetaRow>
            <MetaRow label="Created" muted>{formatDate(task.createdAt)}</MetaRow>
            <MetaRow label="Last updated" muted>{formatDate(task.updatedAt)}</MetaRow>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, children, muted }: { label: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <div>
      <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-slate-light">{label}</div>
      <div className={`flex items-center gap-1.5 text-[13px] ${muted ? "font-medium text-slate" : "font-semibold"}`}>{children}</div>
    </div>
  );
}
