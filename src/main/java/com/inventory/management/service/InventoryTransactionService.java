package com.inventory.management.service;

import com.inventory.management.dto.StockRequest;
import com.inventory.management.model.InventoryTransaction;
import com.inventory.management.model.InventoryTransaction.TransactionType;

import com.inventory.management.repository.InventoryRepository;
import com.inventory.management.repository.InventoryTransactionRepository;
import com.inventory.management.repository.ProductRepository;
import com.inventory.management.repository.WarehouseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventoryTransactionService {

    private final InventoryRepository inventoryRepository;

    private final InventoryTransactionRepository transactionRepository;

    private final ProductRepository productRepository;

    private final WarehouseRepository warehouseRepository;

    public InventoryTransactionService(
            InventoryRepository inventoryRepository,
            InventoryTransactionRepository transactionRepository,
            ProductRepository productRepository,
            WarehouseRepository warehouseRepository) {

        this.inventoryRepository = inventoryRepository;
        this.transactionRepository = transactionRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
    }

    // Stock IN / OUT
    @Transactional
    public InventoryTransaction moveStock(
            StockRequest request,
            TransactionType type) {

        validateRequest(request);

        if (!productRepository.existsById(request.productId())) {
            throw new StockException(
                    ErrorType.NOT_FOUND,
                    "Product does not exist"
            );
        }

        if (!warehouseRepository.existsById(request.warehouseId())) {
            throw new StockException(
                    ErrorType.NOT_FOUND,
                    "Warehouse does not exist"
            );
        }

        if (type == TransactionType.IN) {

            inventoryRepository.increaseStock(
                    request.productId(),
                    request.warehouseId(),
                    request.quantity()
            );

        } else {

            int affectedRows = inventoryRepository.decreaseStock(
                    request.productId(),
                    request.warehouseId(),
                    request.quantity()
            );

            if (affectedRows == 0) {
                throw new StockException(
                        ErrorType.INSUFFICIENT_STOCK,
                        "Insufficient stock"
                );
            }
        }

        InventoryTransaction transaction =
                new InventoryTransaction(
                        request.productId(),
                        request.warehouseId(),
                        type,
                        request.quantity(),
                        request.note()
                );

        return transactionRepository.save(transaction);
    }

    // Request validation
    private void validateRequest(StockRequest request) {

        if (request.productId() == null
                || request.warehouseId() == null
                || request.productId() <= 0
                || request.warehouseId() <= 0) {

            throw new StockException(
                    ErrorType.INVALID_REQUEST,
                    "Invalid product or warehouse ID"
            );
        }

        if (request.quantity() == null
                || request.quantity() <= 0) {

            throw new StockException(
                    ErrorType.INVALID_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        if (request.note() != null
                && request.note().length() > 255) {

            throw new StockException(
                    ErrorType.INVALID_REQUEST,
                    "Note is too long"
            );
        }
    }

    // Get all transaction records
    @Transactional(readOnly = true)
    public List<InventoryTransaction> getAllTransactions() {

        return transactionRepository.findAllByOrderByIdDesc();
    }

    // Get transaction records by product and warehouse
    @Transactional(readOnly = true)
    public List<InventoryTransaction> getTransactions(
            Long productId,
            Long warehouseId) {

        return transactionRepository
                .findByProductIdAndWarehouseIdOrderByIdDesc(
                        productId,
                        warehouseId
                );
    }

    public enum ErrorType {
        INVALID_REQUEST,
        NOT_FOUND,
        INSUFFICIENT_STOCK
    }

    public static class StockException extends RuntimeException {

        private final ErrorType errorType;

        public StockException(ErrorType errorType, String message) {
            super(message);
            this.errorType = errorType;
        }

        public ErrorType getErrorType() {
            return errorType;
        }
    }
}