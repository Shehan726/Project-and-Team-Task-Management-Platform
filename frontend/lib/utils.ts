import type { Role, ProjectStatus, TaskStatus, TaskPriority } from "@/types";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_COLORS = ["#4338CA", "#0EA5E9", "#DB2777", "#16A34A", "#F5A623", "#7C3AED"];
export function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function formatDate(value: string | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...opts,
  });
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function isOverdue(dueDate: string | null, status: TaskStatus) {
  if (!dueDate || status === "done") return false;
  return new Date(dueDate).getTime() < Date.now();
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  project_manager: "Project Manager",
  team_member: "Team Member",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planned: "Planned",
  active: "Active",
  completed: "Completed",
  on_hold: "On hold",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

export const TASK_STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "in_review", "done"];

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export function projectStatusClasses(status: ProjectStatus) {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-800";
    case "planned":
      return "bg-indigo-100 text-indigo-800";
    case "on_hold":
      return "bg-amber-100 text-amber-800";
    case "completed":
      return "bg-gray-200 text-gray-700";
  }
}

export function taskStatusClasses(status: TaskStatus) {
  switch (status) {
    case "todo":
      return "bg-slate-100 text-slate-600";
    case "in_progress":
      return "bg-amber-100 text-amber-800";
    case "in_review":
      return "bg-indigo-100 text-indigo-800";
    case "done":
      return "bg-green-100 text-green-800";
  }
}

export function priorityClasses(priority: TaskPriority) {
  switch (priority) {
    case "low":
      return "bg-green-100 text-green-800";
    case "medium":
      return "bg-amber-100 text-amber-800";
    case "high":
      return "bg-orange-100 text-orange-700";
    case "urgent":
      return "bg-red-100 text-red-700";
  }
}
