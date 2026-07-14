import { apiFetch, buildQuery } from "./client";
import type { ListResponse, SingleResponse, Project, ProjectStatus, ProjectMember } from "@/types";

export interface ListProjectsParams {
  page?: number;
  limit?: number;
  status?: ProjectStatus;
  search?: string;
}

export function listProjects(params: ListProjectsParams = {}, accessToken?: string | null) {
  return apiFetch<ListResponse<Project>>(`/projects${buildQuery(params)}`, { accessToken });
}

export function getProject(id: string, accessToken?: string | null) {
  return apiFetch<SingleResponse<Project>>(`/projects/${id}`, { accessToken });
}

export function createProject(
  input: {
    name: string;
    description?: string;
    status?: ProjectStatus;
    startDate?: string;
    endDate?: string;
    managerId?: string; // Admin only
  },
  accessToken?: string | null
) {
  return apiFetch<SingleResponse<Project>>("/projects", { method: "POST", body: input, accessToken });
}

export function updateProject(
  id: string,
  input: Partial<{
    name: string;
    description: string;
    status: ProjectStatus;
    startDate: string;
    endDate: string;
    managerId: string;
    isArchived: boolean;
  }>,
  accessToken?: string | null
) {
  return apiFetch<SingleResponse<Project>>(`/projects/${id}`, { method: "PUT", body: input, accessToken });
}

export function deleteProject(id: string, accessToken?: string | null) {
  return apiFetch<void>(`/projects/${id}`, { method: "DELETE", accessToken });
}

export function addProjectMember(projectId: string, userId: string, accessToken?: string | null) {
  return apiFetch<SingleResponse<ProjectMember>>(`/projects/${projectId}/members`, {
    method: "POST",
    body: { userId },
    accessToken,
  });
}

export function removeProjectMember(projectId: string, userId: string, accessToken?: string | null) {
  return apiFetch<void>(`/projects/${projectId}/members/${userId}`, { method: "DELETE", accessToken });
}
