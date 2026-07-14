"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProjectSchema, CreateProjectInput } from "@/lib/validations/project";
import { Card, InfoNote } from "@/components/ui/Card";
import { Input, Label, FieldError, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SelectableChip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import type { ProjectStatus, Role } from "@/types";
import { PROJECT_STATUS_LABELS } from "@/lib/utils";

const STATUS_OPTIONS: ProjectStatus[] = ["planned", "active", "on_hold", "completed"];

export function ProjectForm({
  defaultValues,
  onSubmit,
  submitLabel,
  currentUserRole,
  managerLocked,
  managerOptions = [],
}: {
  defaultValues?: Partial<CreateProjectInput>;
  onSubmit: (data: CreateProjectInput) => Promise<void>;
  submitLabel: string;
  currentUserRole: Role;
  managerLocked?: boolean;
  managerOptions?: { id: string; name: string }[];
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { status: "planned", ...defaultValues },
  });

  const status = watch("status");
  const description = watch("description") || "";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card title="Project details" description="Give your project a clear name and description." className="mb-5">
        <div className="mb-4.5">
          <Label htmlFor="name">Project name <span className="text-red-600">*</span></Label>
          <Input id="name" placeholder="e.g. Website Relaunch" {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>

        <div className="mb-4.5">
          <Label htmlFor="description">Description <span className="font-medium text-slate-light">(optional)</span></Label>
          <Textarea id="description" placeholder="What is this project about?" {...register("description")} />
          <p className="mt-1.5 text-right text-[11px] text-slate-light">{description.length} / 500</p>
        </div>

        <div>
          <Label>Status</Label>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((s) => (
              <SelectableChip key={s} selected={status === s} onClick={() => setValue("status", s)}>
                {PROJECT_STATUS_LABELS[s]}
              </SelectableChip>
            ))}
          </div>
        </div>
      </Card>

      <Card title="Timeline" description="Optional — helps track whether the project is on schedule." className="mb-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="startDate">Start date</Label>
            <Input id="startDate" type="date" {...register("startDate")} />
          </div>
          <div>
            <Label htmlFor="endDate">End date</Label>
            <Input id="endDate" type="date" {...register("endDate")} />
            <FieldError message={errors.endDate?.message} />
          </div>
        </div>
      </Card>

      <Card title="Project manager" description="The owner of this project." className="mb-5">
        {currentUserRole === "admin" ? (
          <div>
            <Label htmlFor="managerId">Manager</Label>
            <Select id="managerId" {...register("managerId")}>
              {managerOptions.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
          </div>
        ) : (
          <>
            <div>
              <Label>Manager</Label>
              <Select disabled>
                <option>{managerLocked ? "Locked — you're the owner" : "You (once created)"}</option>
              </Select>
            </div>
            <InfoNote>
              Only an Admin can assign a different manager. As a Project Manager, you&apos;ll automatically
              become the owner.
            </InfoNote>
          </>
        )}
      </Card>

      <div className="flex justify-end gap-2.5">
        <Button type="button" variant="ghost" onClick={() => history.back()}>Cancel</Button>
        <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}
