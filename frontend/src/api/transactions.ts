import { apiRequest } from "./client";

export type TransactionType = "IN" | "OUT";

export interface InventoryTransaction {
  id: number;
  productId: number;
  warehouseId: number;
  transactionType: TransactionType;
  quantity: number;
  note: string | null;
  createdAt: string;
}

export interface TransactionRequest {
  productId: number;
  warehouseId: number;
  quantity: number;
  note: string;
}

export function stockIn(data: TransactionRequest) {
  return apiRequest<InventoryTransaction>(
    "/api/inventory-transactions/in",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export function stockOut(data: TransactionRequest) {
  return apiRequest<InventoryTransaction>(
    "/api/inventory-transactions/out",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export function getTransactions() {
  return apiRequest<InventoryTransaction[]>(
    "/api/inventory-transactions"
  );
}

export function getTransactionsByInventory(
  productId: number,
  warehouseId: number
) {
  return apiRequest<InventoryTransaction[]>(
    `/api/inventory-transactions/${productId}/${warehouseId}`
  );
}
