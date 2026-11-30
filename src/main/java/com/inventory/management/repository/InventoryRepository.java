package com.inventory.management.repository;

import com.inventory.management.model.Inventory;
import com.inventory.management.model.InventoryId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InventoryRepository
        extends JpaRepository<Inventory, InventoryId> {

    List<Inventory> findByProductId(Long productId);

    List<Inventory> findByWarehouseId(Long warehouseId);

    // Stock IN
    @Modifying
    @Query(value = """
        INSERT INTO inventory
            (product_id, warehouse_id, quantity)
        VALUES
            (:productId, :warehouseId, :quantity)
        ON DUPLICATE KEY UPDATE
            quantity = quantity + :quantity
        """, nativeQuery = true)
    int increaseStock(
            @Param("productId") Long productId,
            @Param("warehouseId") Long warehouseId,
            @Param("quantity") Integer quantity
    );

    // Stock OUT
    @Modifying
    @Query(value = """
        UPDATE inventory
        SET quantity = quantity - :quantity
        WHERE product_id = :productId
          AND warehouse_id = :warehouseId
          AND quantity >= :quantity
        """, nativeQuery = true)
    int decreaseStock(
            @Param("productId") Long productId,
            @Param("warehouseId") Long warehouseId,
            @Param("quantity") Integer quantity
    );
}
