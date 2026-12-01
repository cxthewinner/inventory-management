package com.inventory.management.dto;

public record WarehouseTransferRequest(
        Long productId,
        Long sourceWarehouseId,
        Long targetWarehouseId,
        Integer quantity,
        String note
) {
}
