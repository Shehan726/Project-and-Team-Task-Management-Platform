"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTaskSchema, CreateTaskInput } from "@/lib/validations/task";
import { Card, InfoNote } from "@/components/ui/Card";
import { Input, Label, FieldError, Textarea, Hint } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SelectableChip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import type { TaskStatus, TaskPriority } from "@/types";
import { TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from "@/lib/utils";

const STATUS_OPTIONS: TaskStatus[] = ["todo", "in_progress", "in_review", "done"];
const PRIORITY_OPTIONS: TaskPriority[] = ["low", "medium", "high", "urgent"];

const PRIORITY_SELECTED_CLASS: Record<TaskPriority, string> = {
  low: "border-green-600 bg-green-50 text-green-700",
  medium: "border-amber-600 bg-amber-50 text-amber-800",
  high: "border-orange-600 bg-orange-50 text-orange-700",
  urgent: "border-red-600 bg-red-50 text-red-700",
};

export function TaskForm({
  projectName,
  assigneeOptions,
  defaultValues,
  onSubmit,
  submitLabel,
  onDelete,
}: {
  projectName: string;
  assigneeOptions: { id: string; name: string }[];
  defaultValues?: Partial<CreateTaskInput>;
  onSubmit: (data: CreateTaskInput) => Promise<void>;
  submitLabel: string;
  onDelete?: () => void;
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { status: "todo", priority: "medium", assigneeId: "", ...defaultValues },
  });

  const status = watch("status");
  const priority = watch("priority");

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card title="Task details" description="Title and description shown to everyone on this project." className="mb-5">
        <div className="mb-4.5">
          <Label>Project</Label>
          <Input value={projectName} disabled />
          <Hint>Tasks can&apos;t be moved between projects.</Hint>
        </div>
        <div className="mb-4.5">
          <Label htmlFor="title">Title <span className="text-red-600">*</span></Label>
          <Input id="title" placeholder="e.g. Build login page" {...register("title")} />
          <FieldError message={errors.title?.message} />
        </div>
        <div>
          <Label htmlFor="description">Description <span className="font-medium text-slate-light">(optional)</span></Label>
          <Textarea id="description" placeholder="What needs to be done?" {...register("description")} />
        </div>
      </Card>

      <Card title="Status & priority" description="Controls where this task shows up on the board." className="mb-5">
        <div className="mb-4.5">
          <Label>Status</Label>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((s) => (
              <SelectableChip key={s} selected={status === s} onClick={() => setValue("status", s)}>
                {TASK_STATUS_LABELS[s]}
              </SelectableChip>
            ))}
          </div>
        </div>
        <div>
          <Label>Priority</Label>
          <div className="flex flex-wrap gap-2">
            {PRIORITY_OPTIONS.map((p) => (
              <SelectableChip
                key={p}
                selected={priority === p}
                onClick={() => setValue("priority", p)}
                selectedClassName={PRIORITY_SELECTED_CLASS[p]}
              >
                {TASK_PRIORITY_LABELS[p]}
              </SelectableChip>
            ))}
          </div>
        </div>
      </Card>

      <Card title="Assignment" description="Assignee must already be the project manager or a project member." className="mb-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="assigneeId">Assignee <span className="font-medium text-slate-light">(optional)</span></Label>
            <Select id="assigneeId" {...register("assigneeId")}>
              <option value="">Unassigned</option>
              {assigneeOptions.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="dueDate">Due date <span className="font-medium text-slate-light">(optional)</span></Label>
            <Input id="dueDate" type="date" {...register("dueDate")} />
          </div>
        </div>
        <InfoNote>
          Team members can only update the status of tasks assigned to them. Full edits like this
          are limited to Admins and the project&apos;s owning manager.
        </InfoNote>
      </Card>

      <div className="flex items-center justify-between">
        {onDelete ? (
          <Button type="button" variant="dangerGhost" onClick={onDelete}>Delete task</Button>
        ) : <span />}
        <div className="flex gap-2.5">
          <Button type="button" variant="ghost" onClick={() => history.back()}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
        </div>
      </div>
    </form>
  );
}
