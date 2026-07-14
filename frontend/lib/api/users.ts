import { apiFetch, buildQuery } from "./client";
import type { ListResponse, SingleResponse, User, Role } from "@/types";

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role;
  isActive?: boolean;
}

export function listUsers(params: ListUsersParams = {}, accessToken?: string | null) {
  return apiFetch<ListResponse<User>>(`/users${buildQuery(params)}`, { accessToken });
}

export function getUser(id: string, accessToken?: string | null) {
  return apiFetch<SingleResponse<User>>(`/users/${id}`, { accessToken });
}

export function createUser(
  input: { name: string; email: string; password: string; role?: Role },
  accessToken?: string | null
) {
  return apiFetch<SingleResponse<User>>("/users", { method: "POST", body: input, accessToken });
}

export function updateUser(
  id: string,
  input: Partial<{ name: string; role: Role; isActive: boolean; password: string }>,
  accessToken?: string | null
) {
  return apiFetch<SingleResponse<User>>(`/users/${id}`, { method: "PUT", body: input, accessToken });
}

export function deactivateUser(id: string, accessToken?: string | null) {
  return apiFetch<{ data: User; message: string }>(`/users/${id}`, { method: "DELETE", accessToken });
}
