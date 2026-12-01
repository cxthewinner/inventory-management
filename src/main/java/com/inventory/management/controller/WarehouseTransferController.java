package com.inventory.management.controller;

import com.inventory.management.dto.WarehouseTransferRequest;
import com.inventory.management.model.WarehouseTransfer;
import com.inventory.management.service.WarehouseTransferService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transfers")
public class WarehouseTransferController {

    private final WarehouseTransferService transferService;

    public WarehouseTransferController(
            WarehouseTransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    public ResponseEntity<WarehouseTransfer> createTransfer(
            @RequestBody WarehouseTransferRequest request) {

        WarehouseTransfer transfer =
                transferService.createTransfer(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(transfer);
    }

    @GetMapping
    public ResponseEntity<List<WarehouseTransfer>> getAllTransfers() {

        return ResponseEntity.ok(
                transferService.getAllTransfers()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<WarehouseTransfer> getTransferById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                transferService.getTransferById(id)
        );
    }
}
