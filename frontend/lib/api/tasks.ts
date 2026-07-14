import { apiFetch, buildQuery } from "./client";
import type { ListResponse, SingleResponse, Task, TaskComment, TaskStatus, TaskPriority } from "@/types";

export interface ListTasksParams {
  page?: number;
  limit?: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  sortBy?: "dueDate" | "priority" | "status" | "createdAt";
  sortOrder?: "asc" | "desc";
}

export function listProjectTasks(
  projectId: string,
  params: ListTasksParams = {},
  accessToken?: string | null
) {
  return apiFetch<ListResponse<Task>>(`/projects/${projectId}/tasks${buildQuery(params)}`, {
    accessToken,
  });
}

export function getTask(id: string, accessToken?: string | null) {
  return apiFetch<SingleResponse<Task>>(`/tasks/${id}`, { accessToken });
}

export function createTask(
  input: {
    projectId: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: string | null;
    dueDate?: string;
  },
  accessToken?: string | null
) {
  return apiFetch<SingleResponse<Task>>("/tasks", { method: "POST", body: input, accessToken });
}

export function updateTask(
  id: string,
  input: Partial<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId: string | null;
    dueDate: string | null;
  }>,
  accessToken?: string | null
) {
  return apiFetch<SingleResponse<Task>>(`/tasks/${id}`, { method: "PUT", body: input, accessToken });
}

export function updateTaskStatus(id: string, status: TaskStatus, accessToken?: string | null) {
  return apiFetch<SingleResponse<Task>>(`/tasks/${id}/status`, {
    method: "PATCH",
    body: { status },
    accessToken,
  });
}

export function deleteTask(id: string, accessToken?: string | null) {
  return apiFetch<void>(`/tasks/${id}`, { method: "DELETE", accessToken });
}

export function listTaskComments(taskId: string, accessToken?: string | null) {
  return apiFetch<{ data: TaskComment[] }>(`/tasks/${taskId}/comments`, { accessToken });
}

export function addTaskComment(taskId: string, comment: string, accessToken?: string | null) {
  return apiFetch<SingleResponse<TaskComment>>(`/tasks/${taskId}/comments`, {
    method: "POST",
    body: { comment },
    accessToken,
  });
}
