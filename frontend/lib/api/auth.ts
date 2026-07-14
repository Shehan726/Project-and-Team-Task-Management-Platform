import { apiFetch } from "./client";
import type { User } from "@/types";

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export function register(input: { name: string; email: string; password: string }) {
  return apiFetch<AuthResponse>("/auth/register", { method: "POST", body: input });
}

export function login(input: { email: string; password: string }) {
  return apiFetch<AuthResponse>("/auth/login", { method: "POST", body: input });
}

export function refresh() {
  return apiFetch<AuthResponse>("/auth/refresh", { method: "POST" });
}

export function logout() {
  return apiFetch<{ message: string }>("/auth/logout", { method: "POST" });
}
