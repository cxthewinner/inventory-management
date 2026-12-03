package com.inventory.management.service;

import com.inventory.management.model.Product;
import com.inventory.management.repository.ProductRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    // Create a test Product
    private Product createTestProduct(
            Long id,
            String sku,
            String name,
            BigDecimal price,
            Long categoryId) {

        Product product = new Product();

        product.setId(id);
        product.setSku(sku);
        product.setName(name);
        product.setDescription("Test description");
        product.setPrice(price);
        product.setCategoryId(categoryId);

        return product;
    }

    // T-01: Get all products
    @Test
    void getAllProducts_shouldReturnAllProducts() {

        Product p1 = createTestProduct(
                1L, "SKU001", "Laptop",
                new BigDecimal("1000.00"), 1L);

        Product p2 = createTestProduct(
                2L, "SKU002", "Keyboard",
                new BigDecimal("50.00"), 2L);

        List<Product> expected = List.of(p1, p2);

        when(productRepository.findAll())
                .thenReturn(expected);

        List<Product> actual =
                productService.getAllProducts();

        assertEquals(2, actual.size());
        assertSame(expected, actual);

        verify(productRepository).findAll();
    }

    // T-02: Get existing product
    @Test
    void getProductById_shouldReturnProductWhenExists() {

        Product expected = createTestProduct(
                1L, "SKU001", "Laptop",
                new BigDecimal("1000.00"), 1L);

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(expected));

        Optional<Product> actual =
                productService.getProductById(1L);

        assertTrue(actual.isPresent());
        assertSame(expected, actual.orElseThrow());

        verify(productRepository).findById(1L);
    }

    // T-03: Get non-existing product
    @Test
    void getProductById_shouldReturnEmptyWhenNotExists() {

        when(productRepository.findById(99L))
                .thenReturn(Optional.empty());

        Optional<Product> actual =
                productService.getProductById(99L);

        assertTrue(actual.isEmpty());

        verify(productRepository).findById(99L);
    }

    // T-04: Create product
    @Test
    void createProduct_shouldResetIdAndSaveProduct() {

        Product input = createTestProduct(
                999L, "SKU003", "Mouse",
                new BigDecimal("25.00"), 1L);

        when(productRepository.save(any(Product.class)))
                .thenAnswer(invocation -> {

                    Product productToSave =
                            invocation.getArgument(0);

                    assertNull(productToSave.getId());

                    return productToSave;
                });

        Product actual =
                productService.createProduct(input);

        assertNull(input.getId());
        assertSame(input, actual);

        verify(productRepository).save(input);
    }

    // T-05: Update existing product
    @Test
    void updateProduct_shouldUpdateWhenProductExists() {

        Product existing = createTestProduct(
                1L, "SKU001", "Old Laptop",
                new BigDecimal("1000.00"), 1L);

        Product updated = createTestProduct(
                null, "SKU001", "New Laptop",
                new BigDecimal("1200.00"), 2L);

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(existing));

        when(productRepository.save(existing))
                .thenReturn(existing);

        Optional<Product> result =
                productService.updateProduct(1L, updated);

        assertTrue(result.isPresent());

        Product actual = result.orElseThrow();

        assertEquals("New Laptop", actual.getName());
        assertEquals("SKU001", actual.getSku());
        assertEquals(
                new BigDecimal("1200.00"),
                actual.getPrice());
        assertEquals(2L, actual.getCategoryId());

        verify(productRepository).findById(1L);
        verify(productRepository).save(existing);
    }

    // T-06: Update non-existing product
    @Test
    void updateProduct_shouldReturnEmptyWhenNotExists() {

        Product updated = createTestProduct(
                null, "SKU099", "Unknown Product",
                new BigDecimal("100.00"), 1L);

        when(productRepository.findById(99L))
                .thenReturn(Optional.empty());

        Optional<Product> result =
                productService.updateProduct(99L, updated);

        assertTrue(result.isEmpty());

        verify(productRepository).findById(99L);

        verify(productRepository, never())
                .save(any(Product.class));
    }

    // T-07: Delete existing product
    @Test
    void deleteProduct_shouldDeleteWhenExists() {

        when(productRepository.existsById(1L))
                .thenReturn(true);

        boolean result =
                productService.deleteProduct(1L);

        assertTrue(result);

        verify(productRepository).existsById(1L);
        verify(productRepository).deleteById(1L);
    }

    // T-08: Delete non-existing product
    @Test
    void deleteProduct_shouldReturnFalseWhenNotExists() {

        when(productRepository.existsById(99L))
                .thenReturn(false);

        boolean result =
                productService.deleteProduct(99L);

        assertFalse(result);

        verify(productRepository).existsById(99L);

        verify(productRepository, never())
                .deleteById(99L);
    }
}
