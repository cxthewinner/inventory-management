package com.inventory.management.service;

import com.inventory.management.model.Warehouse;
import com.inventory.management.repository.WarehouseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;

    // Constructor Injection
    public WarehouseService(
            WarehouseRepository warehouseRepository) {

        this.warehouseRepository = warehouseRepository;
    }

    // READ: Get all warehouses
    public List<Warehouse> getAllWarehouses() {
        return warehouseRepository.findAll();
    }

    // READ: Get warehouse by ID
    public Optional<Warehouse> getWarehouseById(Long id) {
        return warehouseRepository.findById(id);
    }

    // CREATE: Create warehouse
    public Warehouse createWarehouse(Warehouse warehouse) {

        warehouse.setId(null);

        return warehouseRepository.save(warehouse);
    }

    // UPDATE: Update warehouse
    public Optional<Warehouse> updateWarehouse(
            Long id,
            Warehouse updatedWarehouse) {

        Optional<Warehouse> existingWarehouse =
                warehouseRepository.findById(id);

        if (existingWarehouse.isEmpty()) {
            return Optional.empty();
        }

        Warehouse warehouse = existingWarehouse.get();

        warehouse.setName(updatedWarehouse.getName());

        return Optional.of(
                warehouseRepository.save(warehouse)
        );
    }

    // DELETE: Delete warehouse
    @Transactional
    public DeleteWarehouseResult deleteWarehouse(Long id) {

        Optional<Warehouse> existingWarehouse =
                warehouseRepository.findById(id);

        if (existingWarehouse.isEmpty()) {
            return DeleteWarehouseResult.NOT_FOUND;
        }

        if (warehouseRepository.countReferencesByWarehouseId(id) > 0) {
            return DeleteWarehouseResult.IN_USE;
        }

        warehouseRepository.delete(existingWarehouse.get());

        return DeleteWarehouseResult.DELETED;
    }

    public enum DeleteWarehouseResult {
        DELETED,
        NOT_FOUND,
        IN_USE
    }
}
