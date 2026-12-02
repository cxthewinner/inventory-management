import { apiRequest } from "./client";

export interface WarehouseTransfer {
  id: number;
  productId: number;
  sourceWarehouseId: number;
  targetWarehouseId: number;
  quantity: number;
  note: string | null;
  createdAt: string;
}

export interface TransferRequest {
  productId: number;
  sourceWarehouseId: number;
  targetWarehouseId: number;
  quantity: number;
  note: string;
}

export function createTransfer(data: TransferRequest) {
  return apiRequest<WarehouseTransfer>(
    "/api/transfers",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export function getTransfers() {
  return apiRequest<WarehouseTransfer[]>(
    "/api/transfers"
  );
}

export function getTransfer(id: number) {
  return apiRequest<WarehouseTransfer>(
    `/api/transfers/${id}`
  );
}
