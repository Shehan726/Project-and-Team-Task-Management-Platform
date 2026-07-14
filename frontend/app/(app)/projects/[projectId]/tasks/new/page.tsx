"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { getProject } from "@/lib/api/projects";
import { createTask } from "@/lib/api/tasks";
import { TaskForm } from "@/components/tasks/TaskForm";
import { ErrorBanner } from "@/components/ui/Card";
import type { Project } from "@/types";
import type { CreateTaskInput } from "@/lib/validations/task";

export default function CreateTaskPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const { accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await getProject(params.projectId, accessToken);
      setProject(res.data);
    })();
  }, [params.projectId, accessToken]);

  async function handleSubmit(data: CreateTaskInput) {
    setServerError(null);
    try {
      const res = await createTask(
        {
          projectId: params.projectId,
          title: data.title,
          description: data.description || undefined,
          status: data.status,
          priority: data.priority,
          assigneeId: data.assigneeId || undefined,
          dueDate: data.dueDate || undefined,
        },
        accessToken
      );
      router.push(`/projects/${params.projectId}/tasks/${res.data.id}`);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong.");
      throw err;
    }
  }

  if (!project) return <p className="py-16 text-center text-xs text-slate-light">Loading...</p>;

  const assigneeOptions = [project.manager, ...project.members.map((m) => m.user)];

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> /{" "}
        <Link href={`/projects/${project.id}`} className="font-semibold text-indigo">{project.name}</Link> /{" "}
        <Link href={`/projects/${project.id}/tasks`} className="font-semibold text-indigo">Tasks</Link> / Create task
      </div>
      <div className="mb-6">
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Create task</h1>
        <p className="text-[13px] text-slate">Add a new task to {project.name}.</p>
      </div>

      {serverError && <ErrorBanner message={serverError} />}

      <TaskForm
        projectName={project.name}
        assigneeOptions={assigneeOptions}
        submitLabel="Create task"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
