import { apiRequest } from "./client";

export interface Warehouse {
  id: number;
  name: string;
}

export interface WarehouseRequest {
  name: string;
}

export function getWarehouses() {
  return apiRequest<Warehouse[]>("/api/warehouses");
}

export function getWarehouse(id: number) {
  return apiRequest<Warehouse>(`/api/warehouses/${id}`);
}

export function createWarehouse(data: WarehouseRequest) {
  return apiRequest<Warehouse>("/api/warehouses", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateWarehouse(
  id: number,
  data: WarehouseRequest
) {
  return apiRequest<Warehouse>(`/api/warehouses/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteWarehouse(id: number) {
  return apiRequest<void>(`/api/warehouses/${id}`, {
    method: "DELETE",
  });
}
