package com.inventory.management.dto;

public record StockRequest(
        Long productId,
        Long warehouseId,
        Integer quantity,
        String note
) {
}