package com.inventory.management.repository;

import com.inventory.management.model.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WarehouseRepository
        extends JpaRepository<Warehouse, Long> {

    @Query(value = """
        SELECT
            (SELECT COUNT(*)
             FROM inventory
             WHERE warehouse_id = :warehouseId)
            +
            (SELECT COUNT(*)
             FROM inventory_transactions
             WHERE warehouse_id = :warehouseId)
        """, nativeQuery = true)
    long countReferencesByWarehouseId(
            @Param("warehouseId") Long warehouseId
    );
}

