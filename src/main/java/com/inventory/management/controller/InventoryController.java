
package com.inventory.management.controller;

import com.inventory.management.model.Inventory;
import com.inventory.management.service.InventoryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    // Get all inventory records
    @GetMapping
    public List<Inventory> getAllInventory() {
        return inventoryService.getAllInventory();
    }

    // Get inventory by product and warehouse
    @GetMapping("/{productId}/{warehouseId}")
    public ResponseEntity<Inventory> getInventory(
            @PathVariable Long productId,
            @PathVariable Long warehouseId) {

        return ResponseEntity.of(
                inventoryService.getInventory(productId, warehouseId)
        );
    }

    // Get inventory across all warehouses for one product
    @GetMapping("/product/{productId}")
    public List<Inventory> getInventoryByProduct(
            @PathVariable Long productId) {

        return inventoryService.getInventoryByProduct(productId);
    }

    // Get all products in one warehouse
    @GetMapping("/warehouse/{warehouseId}")
    public List<Inventory> getInventoryByWarehouse(
            @PathVariable Long warehouseId) {

        return inventoryService.getInventoryByWarehouse(warehouseId);
    }
}
