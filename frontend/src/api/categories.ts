import { apiRequest } from "./client";

export interface Category {
  id: number;
  name: string;
}

export interface CategoryRequest {
  name: string;
}

export function getCategories() {
  return apiRequest<Category[]>("/api/categories");
}

export function getCategory(id: number) {
  return apiRequest<Category>(`/api/categories/${id}`);
}

export function createCategory(data: CategoryRequest) {
  return apiRequest<Category>(
    "/api/categories",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export function updateCategory(
  id: number,
  data: CategoryRequest
) {
  return apiRequest<Category>(
    `/api/categories/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}

export function deleteCategory(id: number) {
  return apiRequest<void>(
    `/api/categories/${id}`,
    {
      method: "DELETE",
    }
  );
}
