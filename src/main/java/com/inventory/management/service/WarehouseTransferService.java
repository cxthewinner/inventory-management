package com.inventory.management.service;

import com.inventory.management.dto.WarehouseTransferRequest;
import com.inventory.management.model.WarehouseTransfer;
import com.inventory.management.model.InventoryTransaction;
import com.inventory.management.model.InventoryTransaction.TransactionType;

import com.inventory.management.repository.WarehouseTransferRepository;
import com.inventory.management.repository.InventoryRepository;
import com.inventory.management.repository.InventoryTransactionRepository;
import com.inventory.management.repository.ProductRepository;
import com.inventory.management.repository.WarehouseRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class WarehouseTransferService {

    private final WarehouseTransferRepository transferRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;

    public WarehouseTransferService(
            WarehouseTransferRepository transferRepository,
            InventoryRepository inventoryRepository,
            InventoryTransactionRepository transactionRepository,
            ProductRepository productRepository,
            WarehouseRepository warehouseRepository) {

        this.transferRepository = transferRepository;
        this.inventoryRepository = inventoryRepository;
        this.transactionRepository = transactionRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
    }

    @Transactional
    public WarehouseTransfer createTransfer(
            WarehouseTransferRequest request) {

        // 1. Validate request
        if (request == null
                || request.productId() == null
                || request.sourceWarehouseId() == null
                || request.targetWarehouseId() == null
                || request.quantity() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Required fields cannot be null"
            );
        }

        if (request.quantity() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        if (request.sourceWarehouseId()
                .equals(request.targetWarehouseId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Source and target warehouses must be different"
            );
        }

        // 2. Check product
        if (!productRepository.existsById(request.productId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product does not exist"
            );
        }

        // 3. Check source warehouse
        if (!warehouseRepository.existsById(
                request.sourceWarehouseId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Source warehouse does not exist"
            );
        }

        // 4. Check target warehouse
        if (!warehouseRepository.existsById(
                request.targetWarehouseId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Target warehouse does not exist"
            );
        }

        // 5. Decrease source warehouse stock
        int affectedRows = inventoryRepository.decreaseStock(
                request.productId(),
                request.sourceWarehouseId(),
                request.quantity()
        );

        if (affectedRows == 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Insufficient stock in source warehouse"
            );
        }

        // 6. Increase target warehouse stock
        inventoryRepository.increaseStock(
                request.productId(),
                request.targetWarehouseId(),
                request.quantity()
        );

        // 7. Save transfer record
        WarehouseTransfer transfer =
                new WarehouseTransfer(
                        request.productId(),
                        request.sourceWarehouseId(),
                        request.targetWarehouseId(),
                        request.quantity(),
                        request.note()
                );

        WarehouseTransfer savedTransfer =
                transferRepository.save(transfer);

        // 8. Save OUT transaction
        transactionRepository.save(
                new InventoryTransaction(
                        request.productId(),
                        request.sourceWarehouseId(),
                        TransactionType.OUT,
                        request.quantity(),
                        "Transfer #" + savedTransfer.getId() + " OUT"
                )
        );

        // 9. Save IN transaction
        transactionRepository.save(
                new InventoryTransaction(
                        request.productId(),
                        request.targetWarehouseId(),
                        TransactionType.IN,
                        request.quantity(),
                        "Transfer #" + savedTransfer.getId() + " IN"
                )
        );

        // 10. Return result
        return savedTransfer;
    }

    public List<WarehouseTransfer> getAllTransfers() {
        return transferRepository.findAllByOrderByIdDesc();
    }

    public WarehouseTransfer getTransferById(Long id) {

        return transferRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Transfer does not exist"
                        )
                );
    }
}
