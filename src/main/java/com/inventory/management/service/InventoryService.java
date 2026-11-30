
package com.inventory.management.service;

import com.inventory.management.model.Inventory;
import com.inventory.management.model.InventoryId;
import com.inventory.management.repository.InventoryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional(readOnly = true)
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    // Get all inventory records
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    // Get inventory by composite ID
    public Optional<Inventory> getInventory(
            Long productId,
            Long warehouseId) {

        InventoryId id = new InventoryId(productId, warehouseId);

        return inventoryRepository.findById(id);
    }

    // Get inventory by product
    public List<Inventory> getInventoryByProduct(Long productId) {
        return inventoryRepository.findByProductId(productId);
    }

    // Get inventory by warehouse
    public List<Inventory> getInventoryByWarehouse(Long warehouseId) {
        return inventoryRepository.findByWarehouseId(warehouseId);
    }
}
