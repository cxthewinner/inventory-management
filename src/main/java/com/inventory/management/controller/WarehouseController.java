package com.inventory.management.controller;

import com.inventory.management.model.Warehouse;
import com.inventory.management.service.WarehouseService;
import com.inventory.management.service.WarehouseService.DeleteWarehouseResult;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/warehouses")
public class WarehouseController {

    private final WarehouseService warehouseService;

    // Constructor Injection
    public WarehouseController(WarehouseService warehouseService) {
        this.warehouseService = warehouseService;
    }

    // GET: Get all warehouses
    @GetMapping
    public List<Warehouse> getAllWarehouses() {
        return warehouseService.getAllWarehouses();
    }

    // GET: Get warehouse by ID
    @GetMapping("/{id}")
    public ResponseEntity<Warehouse> getWarehouseById(
            @PathVariable Long id) {

        return ResponseEntity.of(
                warehouseService.getWarehouseById(id)
        );
    }

    // POST: Create warehouse
    @PostMapping
    public ResponseEntity<Warehouse> createWarehouse(
            @RequestBody Warehouse warehouse) {

        Warehouse createdWarehouse =
                warehouseService.createWarehouse(warehouse);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(createdWarehouse.getId())
                .toUri();

        return ResponseEntity
                .created(location)
                .body(createdWarehouse);
    }

    // PUT: Update warehouse
    @PutMapping("/{id}")
    public ResponseEntity<Warehouse> updateWarehouse(
            @PathVariable Long id,
            @RequestBody Warehouse updatedWarehouse) {

        return ResponseEntity.of(
                warehouseService.updateWarehouse(id, updatedWarehouse)
        );
    }

    // DELETE: Delete warehouse
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWarehouse(
            @PathVariable Long id) {

        DeleteWarehouseResult result =
                warehouseService.deleteWarehouse(id);

        return switch (result) {

            case DELETED ->
                    ResponseEntity.noContent().build();

            case NOT_FOUND ->
                    ResponseEntity.notFound().build();

            case IN_USE ->
                    ResponseEntity.status(HttpStatus.CONFLICT).build();
        };
    }
}

