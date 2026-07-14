"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { getProject, updateProject, deleteProject } from "@/lib/api/projects";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Card, ErrorBanner } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Project } from "@/types";
import type { CreateProjectInput } from "@/lib/validations/project";

export default function EditProjectPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await getProject(params.projectId, accessToken);
      setProject(res.data);
    })();
  }, [params.projectId, accessToken]);

  async function handleSubmit(data: CreateProjectInput) {
    setServerError(null);
    try {
      await updateProject(
        params.projectId,
        {
          name: data.name,
          description: data.description || undefined,
          status: data.status,
          startDate: data.startDate || undefined,
          endDate: data.endDate || undefined,
          ...(user?.role === "admin" && data.managerId ? { managerId: data.managerId } : {}),
        },
        accessToken
      );
      router.push(`/projects/${params.projectId}`);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong.");
      throw err;
    }
  }

  async function handleArchive() {
    if (!confirm("Archive this project? It will be hidden from active lists.")) return;
    await updateProject(params.projectId, { isArchived: true }, accessToken);
    router.push("/projects");
  }

  async function handleDelete() {
    if (!confirm("Delete this project? This will soft-delete it and all its tasks.")) return;
    await deleteProject(params.projectId, accessToken);
    router.push("/projects");
  }

  if (!project || !user) return <p className="py-16 text-center text-xs text-slate-light">Loading...</p>;

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> /{" "}
        <Link href={`/projects/${project.id}`} className="font-semibold text-indigo">{project.name}</Link> / Edit
      </div>
      <div className="mb-6">
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Edit project</h1>
        <p className="text-[13px] text-slate">Update details for {project.name}.</p>
      </div>

      {serverError && <ErrorBanner message={serverError} />}

      <ProjectForm
        submitLabel="Save changes"
        currentUserRole={user.role}
        managerLocked={user.role !== "admin"}
        managerOptions={[{ id: project.manager.id, name: project.manager.name }]}
        defaultValues={{
          name: project.name,
          description: project.description ?? "",
          status: project.status,
          startDate: project.startDate ?? "",
          endDate: project.endDate ?? "",
          managerId: project.managerId,
        }}
        onSubmit={handleSubmit}
      />

      <Card title="Danger zone" description="These actions affect the whole project and everyone in it." className="mt-5 border-red-200 bg-red-50/30">
        <div className="flex items-center justify-between border-b border-red-100 py-3">
          <div>
            <b className="mb-0.5 block text-[13px] font-semibold">Archive this project</b>
            <span className="text-xs text-slate">Hides it from active lists. Members keep read access.</span>
          </div>
          <Button variant="dangerGhost" type="button" onClick={handleArchive}>Archive</Button>
        </div>
        <div className="flex items-center justify-between pt-3">
          <div>
            <b className="mb-0.5 block text-[13px] font-semibold">Delete this project</b>
            <span className="text-xs text-slate">Soft-deletes the project and all its tasks.</span>
          </div>
          <Button variant="dangerGhost" type="button" onClick={handleDelete}>Delete</Button>
        </div>
      </Card>
    </div>
  );
}
