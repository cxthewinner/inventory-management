package com.inventory.management.controller;

import com.inventory.management.dto.StockRequest;
import com.inventory.management.model.InventoryTransaction;
import com.inventory.management.model.InventoryTransaction.TransactionType;

import com.inventory.management.service.InventoryTransactionService;
import com.inventory.management.service.InventoryTransactionService.StockException;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory-transactions")
public class InventoryTransactionController {

    private final InventoryTransactionService transactionService;

    public InventoryTransactionController(
            InventoryTransactionService transactionService) {

        this.transactionService = transactionService;
    }

    // Stock IN
    @PostMapping("/in")
    public ResponseEntity<InventoryTransaction> stockIn(
            @RequestBody StockRequest request) {

        InventoryTransaction transaction =
                transactionService.moveStock(
                        request,
                        TransactionType.IN
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(transaction);
    }

    // Stock OUT
    @PostMapping("/out")
    public ResponseEntity<InventoryTransaction> stockOut(
            @RequestBody StockRequest request) {

        InventoryTransaction transaction =
                transactionService.moveStock(
                        request,
                        TransactionType.OUT
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(transaction);
    }

    // GET all transactions
    @GetMapping
    public List<InventoryTransaction> getAllTransactions() {

        return transactionService.getAllTransactions();
    }

    // GET transactions by product and warehouse
    @GetMapping("/{productId}/{warehouseId}")
    public List<InventoryTransaction> getTransactions(
            @PathVariable Long productId,
            @PathVariable Long warehouseId) {

        return transactionService.getTransactions(
                productId,
                warehouseId
        );
    }

    // Business exception handling
    @ExceptionHandler(StockException.class)
    public ResponseEntity<Map<String, String>> handleStockException(
            StockException exception) {

        HttpStatus status = switch (exception.getErrorType()) {

            case INVALID_REQUEST -> HttpStatus.BAD_REQUEST;

            case NOT_FOUND -> HttpStatus.NOT_FOUND;

            case INSUFFICIENT_STOCK -> HttpStatus.CONFLICT;
        };

        return ResponseEntity
                .status(status)
                .body(Map.of("message", exception.getMessage()));
    }

    // Database constraint exception handling
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDatabaseException(
            DataIntegrityViolationException exception) {

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(Map.of(
                        "message",
                        "Database constraint violation"
                ));
    }
}
