"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RequireRole } from "@/components/layout/AppShell";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { createProject } from "@/lib/api/projects";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { ErrorBanner } from "@/components/ui/Card";
import type { CreateProjectInput } from "@/lib/validations/project";

function CreateProjectInner() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(data: CreateProjectInput) {
    setServerError(null);
    try {
      const res = await createProject(
        {
          name: data.name,
          description: data.description || undefined,
          status: data.status,
          startDate: data.startDate || undefined,
          endDate: data.endDate || undefined,
          managerId: data.managerId || undefined,
        },
        accessToken
      );
      router.push(`/projects/${res.data.id}`);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong.");
      throw err;
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/projects" className="font-semibold text-indigo">Projects</Link> / Create project
      </div>
      <div className="mb-6">
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Create project</h1>
        <p className="text-[13px] text-slate">Set up a new project. You&apos;ll be able to add members and tasks after.</p>
      </div>

      {serverError && <ErrorBanner message={serverError} />}

      <ProjectForm
        submitLabel="Create project"
        currentUserRole={user.role}
        onSubmit={handleSubmit}
        managerOptions={[{ id: user.id, name: `${user.name} (me)` }]}
      />
    </div>
  );
}

export default function CreateProjectPage() {
  return (
    <RequireRole roles={["admin", "project_manager"]}>
      <CreateProjectInner />
    </RequireRole>
  );
}
