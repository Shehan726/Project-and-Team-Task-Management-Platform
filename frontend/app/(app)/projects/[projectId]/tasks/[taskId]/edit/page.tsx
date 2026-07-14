"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { getProject } from "@/lib/api/projects";
import { getTask, updateTask, deleteTask } from "@/lib/api/tasks";
import { TaskForm } from "@/components/tasks/TaskForm";
import { ErrorBanner } from "@/components/ui/Card";
import type { Project, Task } from "@/types";
import type { CreateTaskInput } from "@/lib/validations/task";

export default function EditTaskPage() {
  const params = useParams<{ projectId: string; taskId: string }>();
  const router = useRouter();
  const { accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [projRes, taskRes] = await Promise.all([
        getProject(params.projectId, accessToken),
        getTask(params.taskId, accessToken),
      ]);
      setProject(projRes.data);
      setTask(taskRes.data);
    })();
  }, [params.projectId, params.taskId, accessToken]);

  async function handleSubmit(data: CreateTaskInput) {
    setServerError(null);
    try {
      await updateTask(
        params.taskId,
        {
          title: data.title,
          description: data.description || undefined,
          status: data.status,
          priority: data.priority,
          assigneeId: data.assigneeId || null,
          dueDate: data.dueDate || null,
        },
        accessToken
      );
      router.push(`/projects/${params.projectId}/tasks/${params.taskId}`);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong.");
      throw err;
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this task? This can't be undone from here.")) return;
    await deleteTask(params.taskId, accessToken);
    router.push(`/projects/${params.projectId}/tasks`);
  }

  if (!project || !task) return <p className="py-16 text-center text-xs text-slate-light">Loading...</p>;

  const assigneeOptions = [project.manager, ...project.members.map((m) => m.user)];

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> /{" "}
        <Link href={`/projects/${project.id}`} className="font-semibold text-indigo">{project.name}</Link> /{" "}
        <Link href={`/projects/${project.id}/tasks/${task.id}`} className="font-semibold text-indigo">{task.title}</Link> / Edit
      </div>
      <div className="mb-6">
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Edit task</h1>
        <p className="text-[13px] text-slate">Update details for this task within {project.name}.</p>
      </div>

      {serverError && <ErrorBanner message={serverError} />}

      <TaskForm
        projectName={project.name}
        assigneeOptions={assigneeOptions}
        submitLabel="Save changes"
        onDelete={handleDelete}
        defaultValues={{
          title: task.title,
          description: task.description ?? "",
          status: task.status,
          priority: task.priority,
          assigneeId: task.assigneeId ?? "",
          dueDate: task.dueDate ?? "",
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
