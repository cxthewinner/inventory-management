import { apiRequest } from "./client";

export type UserRole = "ADMIN" | "MANAGER" | "STAFF";

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  enabled: boolean;
  createdAt: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export function getUsers() {
  return apiRequest<User[]>("/api/users");
}

export function getUser(id: number) {
  return apiRequest<User>(`/api/users/${id}`);
}

export function createUser(data: CreateUserRequest) {
  return apiRequest<User>("/api/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
