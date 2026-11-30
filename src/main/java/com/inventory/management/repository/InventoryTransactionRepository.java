package com.inventory.management.repository;

import com.inventory.management.model.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryTransactionRepository
        extends JpaRepository<InventoryTransaction, Long> {

    List<InventoryTransaction> findAllByOrderByIdDesc();

    List<InventoryTransaction>
    findByProductIdAndWarehouseIdOrderByIdDesc(
            Long productId,
            Long warehouseId
    );
}
