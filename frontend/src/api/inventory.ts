import { apiRequest } from "./client";

export interface Inventory {
  productId: number;
  warehouseId: number;
  quantity: number;
}

export function getInventory() {
  return apiRequest<Inventory[]>("/api/inventory");
}

export function getInventoryByProduct(productId: number) {
  return apiRequest<Inventory[]>(
    `/api/inventory/product/${productId}`
  );
}

export function getInventoryByWarehouse(warehouseId: number) {
  return apiRequest<Inventory[]>(
    `/api/inventory/warehouse/${warehouseId}`
  );
}

export function getInventoryDetail(
  productId: number,
  warehouseId: number
) {
  return apiRequest<Inventory>(
    `/api/inventory/${productId}/${warehouseId}`
  );
}
