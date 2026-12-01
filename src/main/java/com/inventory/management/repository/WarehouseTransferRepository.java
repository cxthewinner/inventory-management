package com.inventory.management.repository;

import com.inventory.management.model.WarehouseTransfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WarehouseTransferRepository
        extends JpaRepository<WarehouseTransfer, Long> {

    List<WarehouseTransfer> findAllByOrderByIdDesc();
}
