export type Role = "admin" | "project_manager" | "team_member";

export type ProjectStatus = "planned" | "active" | "completed" | "on_hold";

export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  addedAt: string;
  user: Pick<User, "id" | "name" | "email">;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  startDate: string | null;
  endDate: string | null;
  managerId: string;
  manager: Pick<User, "id" | "name" | "email">;
  members: ProjectMember[];
  _count: { tasks: number };
  progress?: number; // only present on GET /projects/:id
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  assignee: Pick<User, "id" | "name" | "email"> | null;
  creator: Pick<User, "id" | "name" | "email">;
  project: Pick<Project, "id" | "name" | "managerId">;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  comment: string;
  createdAt: string;
  user: Pick<User, "id" | "name" | "email">;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface SingleResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  statusCode: number;
  errorCode:
    | "BAD_REQUEST"
    | "UNAUTHORIZED"
    | "TOKEN_EXPIRED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "CONFLICT"
    | "TOO_MANY_REQUESTS"
    | "INTERNAL_ERROR";
  message: string;
  details?: { path: string; message: string }[];
}
