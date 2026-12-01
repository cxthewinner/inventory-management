import { apiRequest } from "./client";

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "STAFF";
  enabled: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserResponse;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export function login(data: LoginRequest) {
  return apiRequest<AuthResponse>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    false
  );
}

export function register(data: RegisterRequest) {
  return apiRequest<AuthResponse>(
    "/api/auth/register",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    false
  );
}

export function getCurrentUser() {
  return apiRequest<UserResponse>("/api/users/me");
}
