import { z } from "zod";

export const taskStatusEnum = z.enum(["todo", "in_progress", "in_review", "done"]);
export const taskPriorityEnum = z.enum(["low", "medium", "high", "urgent"]);

export const createTaskSchema = z.object({
  title: z.string().min(2, "Title is required").max(200),
  description: z.string().max(2000).optional().or(z.literal("")),
  status: taskStatusEnum.default("todo"),
  priority: taskPriorityEnum.default("medium"),
  assigneeId: z.string().optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const editTaskSchema = createTaskSchema;
export type EditTaskInput = z.infer<typeof editTaskSchema>;

export const taskStatusUpdateSchema = z.object({
  status: taskStatusEnum,
});
export type TaskStatusUpdateInput = z.infer<typeof taskStatusUpdateSchema>;

export const taskCommentSchema = z.object({
  comment: z.string().min(1, "Comment can't be empty").max(2000),
});
export type TaskCommentInput = z.infer<typeof taskCommentSchema>;
