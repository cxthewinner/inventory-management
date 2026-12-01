import { apiRequest } from "./client";

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  price: number | string;
  categoryId: number;
}

export interface ProductRequest {
  sku: string;
  name: string;
  description: string | null;
  price: number;
  categoryId: number;
}

export function getProducts() {
  return apiRequest<Product[]>("/api/products");
}

export function getProduct(id: number) {
  return apiRequest<Product>(`/api/products/${id}`);
}

export function createProduct(data: ProductRequest) {
  return apiRequest<Product>(
    "/api/products",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export function updateProduct(
  id: number,
  data: ProductRequest
) {
  return apiRequest<Product>(
    `/api/products/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}

export function deleteProduct(id: number) {
  return apiRequest<void>(
    `/api/products/${id}`,
    {
      method: "DELETE",
    }
  );
}
